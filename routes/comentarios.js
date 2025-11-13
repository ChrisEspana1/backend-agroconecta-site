const express = require('express');
const router = express.Router();
const db = require('../db'); // conexión a MariaDB
const { checkOffensiveWords } = require('./utils/moderation');

// Crear comentario
router.post('/', async (req, res) => {
  try {
    const { noticia_id, contenido, autor_nombre } = req.body;

    if (!noticia_id || !contenido || !autor_nombre) {
      return res.status(400).json({ error: 'Datos incompletos' });
    }

    if (checkOffensiveWords(contenido)) {
      return res.status(400).json({ error: 'Comentario contiene contenido ofensivo' });
    }

    const [result] = await db.execute(
      `INSERT INTO comentarios (noticia_id, autor_nombre, contenido)
       VALUES (?, ?, ?)`,
      [noticia_id, autor_nombre, contenido]
    );

    res.status(201).json({ id: result.insertId, message: 'Comentario creado correctamente' });
  } catch (error) {
    console.error('Error al crear comentario:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

// Listar comentarios por noticia
router.get('/:noticia_id', async (req, res) => {
  try {
    const noticia_id = req.params.noticia_id;

    const [rows] = await db.execute(
      `SELECT * FROM comentarios WHERE noticia_id = ? ORDER BY fecha_creacion DESC`,
      [noticia_id]
    );

    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener comentarios:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
});

module.exports = router;