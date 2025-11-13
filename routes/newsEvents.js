const express = require('express');
const router = express.Router();
const db = require('../db'); // conexión a MariaDB
const { checkOffensiveWords } = require('./utils/moderation'); // función para moderar comentarios

// Obtener noticia/evento por ID
router.get('/:id/event', async (req, res) => {
  try {
    const id = req.params.id;

    const [rows] = await db.execute(
      `SELECT * FROM news_events WHERE id = ?`,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Noticia/Evento no encontrado' });
    }

    res.status(200).json(rows[0]);
  } catch (error) {
    console.error('Error al obtener noticia/evento:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Listar noticias/eventos con filtro por tipo y paginación
router.get('/filter', async (req, res) => {
  try {
    const tipo = req.query.tipo || 'noticia';
    const pagina = parseInt(req.query.pagina) || 1;
    const porPagina = 10;
    const offset = (pagina - 1) * porPagina;

    const [rows] = await db.execute(
      `SELECT id, titulo, tipo, fecha_evento, autor_uid, created_at, imagen_url
       FROM news_events
       WHERE tipo = ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [tipo, porPagina, offset]
    );

    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al listar noticias/eventos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Listar noticias/eventos creados por el usuario actual con paginación y total
router.get('/mine', async (req, res) => {
  try {
    const uid = req.query.uid; // ✅ Mover esta línea arriba
    const pagina = parseInt(req.query.pagina) || 1;
    const porPagina = 10;
    const offset = (pagina - 1) * porPagina;

    if (!uid) {
      return res.status(400).json({ error: 'UID del usuario es requerido' });
    }

    // ✅ Consulta para obtener registros paginados
    const [rows] = await db.execute(
      `SELECT id, titulo, tipo, fecha_evento, autor_uid, created_at, imagen_url, descripcion, etiquetas
       FROM news_events
       WHERE autor_uid = ?
       ORDER BY created_at DESC
       LIMIT ? OFFSET ?`,
      [uid, porPagina, offset]
    );

    // ✅ Consulta para obtener el total de registros
    const [countResult] = await db.execute(
      `SELECT COUNT(*) AS total FROM news_events WHERE autor_uid = ?`,
      [uid]
    );

    const total = countResult[0].total;

    res.status(200).json({ registros: rows, total });
  } catch (error) {
    console.error('Error al listar noticias del usuario:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// GET /api/news-events?tipo=noticia&mes=2025-10&pagina=1
router.get('/', async (req, res) => {
  try {
    const tipo = req.query.tipo; // puede ser 'noticia', 'evento' o vacío
    const mes = req.query.mes;   // formato 'YYYY-MM'
    const pagina = parseInt(req.query.pagina) || 1;
    const porPagina = 3;
    const offset = (pagina - 1) * porPagina;

    // Construcción dinámica de filtros
    let query = `
      SELECT id, titulo, tipo, fecha_evento, descripcion, etiquetas, autor_uid, created_at, imagen_url
      FROM news_events
      WHERE 1 = 1
    `;
    const params = [];

    if (tipo && tipo !== '') {
      query += ` AND tipo = ?`;
      params.push(tipo);
    }

    if (mes) {
      query += ` AND DATE_FORMAT(created_at, '%Y-%m') = ?`;
      params.push(mes);
    }

    query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(porPagina, offset);

    const [rows] = await db.execute(query, params);

    // Consulta para contar el total de registros
    let countQuery = `
      SELECT COUNT(*) as total
      FROM news_events
      WHERE 1 = 1
    `;
    const countParams = [];

    if (tipo && tipo !== '') {
      countQuery += ` AND tipo = ?`;
      countParams.push(tipo);
    }

    if (mes) {
      countQuery += ` AND DATE_FORMAT(created_at, '%Y-%m') = ?`;
      countParams.push(mes);
    }

    const [countRows] = await db.execute(countQuery, countParams);
    const totalRegistros = countRows[0].total;

    res.status(200).json({
      registros: rows,
      total: totalRegistros
    });
  } catch (error) {
    console.error('Error al filtrar noticias:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Crear noticia o evento
router.post('/', async (req, res) => {
  try {
    console.log('Datos recibidos:', req.body);

    const { titulo, descripcion, imagen_url, etiquetas, tipo, fecha_evento } = req.body;

    // ... validaciones ...

    const autor_uid = req.session?.uid || req.body.autor_uid;
    if (!autor_uid) {
      return res.status(401).json({ error: 'Usuario no autenticado' });
    }

    const [result] = await db.execute(
      `INSERT INTO news_events (titulo, descripcion, autor_uid, imagen_url, etiquetas, tipo, fecha_evento)
   VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        titulo,
        descripcion,
        autor_uid,
        imagen_url || null,
        etiquetas ? JSON.stringify(etiquetas) : null,
        tipo,
        fecha_evento || null
      ]
    );

    res.status(201).json({ id: result.insertId, message: 'Noticia/Evento creado correctamente' });
  } catch (error) {
    console.error('Error al crear noticia/evento:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});


// ✅ Actualizar noticia/evento
router.put('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const {
      titulo,
      descripcion,
      imagen_url,
      etiquetas,
      tipo,
      fecha_evento
    } = req.body;

    // Validar tipo
    if (!['noticia', 'evento'].includes(tipo)) {
      return res.status(400).json({ error: 'Tipo inválido' });
    }

    // Validar campos obligatorios
    if (!titulo || !descripcion || !tipo) {
      return res.status(400).json({ error: 'Faltan campos obligatorios' });
    }

    // Asegurar formato correcto
    const etiquetasFinal = Array.isArray(etiquetas)
      ? JSON.stringify(etiquetas)
      : typeof etiquetas === 'string'
        ? etiquetas
        : '[]';

    const fechaEventoFinal = fecha_evento || null;

    console.log('Actualizando noticia con:', {
      titulo,
      descripcion,
      imagen_url,
      etiquetasFinal,
      tipo,
      fechaEventoFinal,
      id
    });

    const [result] = await db.execute(
      `UPDATE news_events
       SET titulo = ?, descripcion = ?, imagen_url = ?, etiquetas = ?, tipo = ?, fecha_evento = ?
       WHERE id = ?`,
      [titulo, descripcion, imagen_url || null, etiquetasFinal, tipo, fechaEventoFinal, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Noticia/Evento no encontrado' });
    }

    res.status(200).json({ message: 'Noticia/Evento actualizado correctamente' });
  } catch (error) {
    console.error('Error al actualizar noticia/evento:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// DELETE /api/news-events/:id
router.delete('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.execute('DELETE FROM news_events WHERE id = ?', [id]);
    res.status(200).json({ message: 'Noticia eliminada correctamente' });
  } catch (error) {
    console.error('Error al eliminar noticia:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Eliminar noticia propia (proveedor)
router.delete('/mine/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const autor_uid = req.session?.uid || req.body.autor_uid;

    if (!autor_uid) {
      return res.status(401).json({ error: 'Usuario no autenticado' });
    }

    const [result] = await db.execute(
      'DELETE FROM news_events WHERE id = ? AND autor_uid = ?',
      [id, autor_uid]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Noticia no encontrada o no pertenece al usuario' });
    }

    res.status(200).json({ message: 'Noticia eliminada correctamente' });
  } catch (error) {
    console.error('Error al eliminar noticia propia:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;
