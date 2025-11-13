const express = require('express');
const router = express.Router();
const db = require('../db');

// Obtener temas por curso
router.get('/tema', async (req, res) => {
  const { curso_id } = req.query;
  try {
    const [rows] = await db.query(
      'SELECT * FROM foro_tema WHERE curso_id = ? ORDER BY fecha_creacion DESC',
      [curso_id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener temas del foro' });
  }
});

// Crear nuevo tema
router.post('/tema', async (req, res) => {
  const { curso_id, usuario_id, titulo, descripcion } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO foro_tema (curso_id, usuario_id, titulo, descripcion) VALUES (?, ?, ?, ?)',
      [curso_id, usuario_id, titulo, descripcion]
    );
    res.json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Error al crear tema' });
  }
});

// Obtener respuestas por tema
router.get('/respuestas', async (req, res) => {
  const { tema_id } = req.query;
  try {
    const [rows] = await db.query(
      'SELECT * FROM foro_respuesta WHERE tema_id = ? ORDER BY fecha_respuesta ASC',
      [tema_id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener respuestas' });
  }
});

// Crear respuesta
router.post('/respuesta', async (req, res) => {
  const { tema_id, usuario_id, contenido } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO foro_respuesta (tema_id, usuario_id, contenido) VALUES (?, ?, ?)',
      [tema_id, usuario_id, contenido]
    );
    res.json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Error al crear respuesta' });
  }
});

module.exports = router;