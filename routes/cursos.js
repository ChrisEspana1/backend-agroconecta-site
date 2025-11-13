const express = require('express');
const router = express.Router();
const db = require('../db');

//
// ==========================
// CURSOS
// ==========================
// Obtener todos los cursos
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM curso');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener cursos' });
  }
});

// Obtener curso por ID
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM curso WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener curso' });
  }
});

// Crear nuevo curso
router.post('/', async (req, res) => {
  const { titulo, descripcion, categoria, nivel, url_video } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO curso (titulo, descripcion, categoria, nivel, url_video) VALUES (?, ?, ?, ?, ?)',
      [titulo, descripcion, categoria, nivel, url_video]
    );
    res.status(201).json({ mensaje: 'Curso creado correctamente', id: result.insertId });
  } catch (err) {
    console.error('Error al crear curso:', err);
    res.status(500).json({ error: 'Error al crear el curso' });
  }
});

// Actualizar curso por ID (incluyendo estado)
router.put('/:id', async (req, res) => {
  const { titulo, descripcion, categoria, nivel, url_video, estado } = req.body;
  try {
    await db.query(
      'UPDATE curso SET titulo = ?, descripcion = ?, categoria = ?, nivel = ?, url_video = ?, estado = ? WHERE id = ?',
      [titulo, descripcion, categoria, nivel, url_video, estado, req.params.id]
    );
    res.json({ mensaje: 'Curso actualizado correctamente' });
  } catch (err) {
    console.error('Error al actualizar curso:', err);
    res.status(500).json({ error: 'Error al actualizar el curso' });
  }
});


//
// ==========================
// CONTENIDOS
// ==========================
// Obtener contenidos por curso
router.get('/:id/contenidos', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM contenido WHERE curso_id = ?', [req.params.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener contenidos del curso' });
  }
});

// Crear nuevo contenido para un curso
router.post('/:curso_id/contenidos', async (req, res) => {
  const { titulo, descripcion, url_recurso } = req.body;
  const { curso_id } = req.params;

  try {
    const [result] = await db.query(
      'INSERT INTO contenido (curso_id, titulo, descripcion, url_recurso) VALUES (?, ?, ?, ?)',
      [curso_id, titulo, descripcion, url_recurso]
    );

    res.status(201).json({
      mensaje: 'Contenido creado correctamente',
      id: result.insertId
    });
  } catch (err) {
    console.error('Error al crear contenido:', err);
    res.status(500).json({ error: 'Error al crear el contenido' });
  }
});

// Actualizar contenido por curso_id y contenido_id
router.put('/:curso_id/contenidos/:contenido_id', async (req, res) => {
  const { titulo, descripcion, url_recurso } = req.body;
  const { curso_id, contenido_id } = req.params;

  try {
    const [result] = await db.query(
      'UPDATE contenido SET titulo = ?, descripcion = ?, url_recurso = ? WHERE id = ? AND curso_id = ?',
      [titulo, descripcion, url_recurso, contenido_id, curso_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Contenido no encontrado o curso_id incorrecto' });
    }

    res.json({ mensaje: 'Contenido actualizado correctamente' });
  } catch (err) {
    console.error('Error al actualizar contenido:', err);
    res.status(500).json({ error: 'Error al actualizar el contenido' });
  }
});


//
// ==========================
// PROVEEDORES
// ==========================

// Obtener proveedores asignados a un curso (JOIN curso_proveedor + proveedor)
router.get('/:id/proveedores', async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(
      `SELECT 
         p.id            AS proveedor_id,
         p.nombre,
         p.contacto,
         p.servicio,
         p.tipo_contacto,
         cp.activo,
         cp.notas,
         cp.id AS curso_proveedor_id,
         cp.asignado_en
       FROM curso_proveedor cp
       INNER JOIN proveedor p ON p.id = cp.proveedor_id
       WHERE cp.curso_id = ?`,
      [id]
    );

    res.json(rows);
  } catch (err) {
    console.error('Error al obtener proveedores del curso:', err);
    res.status(500).json({ error: 'Error al obtener proveedores del curso' });
  }
});

// Asignar proveedor existente a un curso
router.post('/:curso_id/proveedores/asignar', async (req, res) => {
  const { curso_id } = req.params;
  const { proveedorId } = req.body;

  if (!proveedorId) {
    return res.status(400).json({ error: 'El proveedorId es requerido' });
  }

  try {
    const [existe] = await db.query(
      'SELECT * FROM curso_proveedor WHERE curso_id = ? AND proveedor_id = ?',
      [curso_id, proveedorId]
    );

    if (existe.length > 0) {
      return res.status(409).json({ error: 'El proveedor ya está asignado a este curso' });
    }

    const [result] = await db.query(
      'INSERT INTO curso_proveedor (curso_id, proveedor_id, activo, asignado_en) VALUES (?, ?, ?, NOW())',
      [curso_id, proveedorId, 1]
    );

    res.status(201).json({ mensaje: 'Proveedor asignado correctamente', id: result.insertId });
  } catch (err) {
    console.error('Error al asignar proveedor:', err);
    res.status(500).json({ error: 'Error al asignar proveedor al curso' });
  }
});

// Eliminar asignación por ID de curso_proveedor
router.delete('/proveedores/asignacion/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.query(
      'DELETE FROM curso_proveedor WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Asignación no encontrada' });
    }

    res.json({ mensaje: 'Asignación eliminada correctamente' });
  } catch (err) {
    console.error('Error al eliminar asignación:', err);
    res.status(500).json({ error: 'Error al eliminar asignación del proveedor' });
  }
});



//
// ==========================
// PALABRAS CLAVE (KEYWORDS)
// ==========================
// Obtener keywords por curso
router.get('/:id/keywords', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM palabra_clave WHERE curso_id = ?', [req.params.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener keywords' });
  }
});

// Crear nueva keyword
router.post('/:curso_id/keywords', async (req, res) => {
  const { palabra } = req.body;
  const { curso_id } = req.params;
  try {
    const [result] = await db.query(
      'INSERT INTO palabra_clave (curso_id, palabra) VALUES (?, ?)',
      [curso_id, palabra]
    );
    res.status(201).json({ mensaje: 'Keyword creada correctamente', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Error al crear keyword' });
  }
});

// Actualizar keyword
router.put('/:curso_id/keywords/:keyword_id', async (req, res) => {
  const { palabra } = req.body;
  const { curso_id, keyword_id } = req.params;
  try {
    const [result] = await db.query(
      'UPDATE palabra_clave SET palabra = ? WHERE id = ? AND curso_id = ?',
      [palabra, keyword_id, curso_id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Keyword no encontrada' });
    }
    res.json({ mensaje: 'Keyword actualizada correctamente' });
  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar keyword' });
  }
});

module.exports = router;