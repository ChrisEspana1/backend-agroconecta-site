const express = require('express');
const router = express.Router();
const db = require('../db');

// Crear nuevo feedback
router.post('/', async (req, res) => {
  const {
    nombre,
    correo,
    cursoId,
    contenido,
    claridad,
    actualidad,
    temasProfundizar,
    metodologia,
    recursosUtiles,
    mejoras,
    recomendacion,
    comentariosAdicionales
  } = req.body;

  try {
    const [result] = await db.query(
      `INSERT INTO feedback (
        nombre, correo, curso_id, contenido, claridad, actualidad,
        temas_profundizar, metodologia, recursos_utiles, mejoras,
        recomendacion, comentarios_adicionales
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nombre,
        correo,
        cursoId,
        contenido,
        claridad,
        actualidad,
        temasProfundizar,
        metodologia,
        recursosUtiles,
        mejoras,
        recomendacion,
        comentariosAdicionales
      ]
    );

    res.status(201).json({ mensaje: 'Feedback enviado correctamente', id: result.insertId });
  } catch (err) {
    console.error('Error al guardar feedback:', err);
    res.status(500).json({ error: 'Error al guardar feedback' });
  }
});

//Validar acceso para enviar feedback
router.post('/validar-acceso', async (req, res) => {
  const { cursoId, correo } = req.body;

  if (!cursoId || !correo) {
    return res.status(400).json({ mensaje: 'Faltan datos para validar acceso.' });
  }

  try {
    const [rows] = await db.query(
      'SELECT id FROM feedback WHERE curso_id = ? AND correo = ?',
      [cursoId, correo]
    );

    if (rows.length > 0) {
      return res.status(403).json({ mensaje: 'Ya enviaste feedback para este curso.' });
    }

    res.status(200).json({ mensaje: 'Acceso permitido.' });
  } catch (error) {
    console.error('Error al validar acceso:', error);
    res.status(500).json({ mensaje: 'Error al validar acceso.' });
  }
});

// Obtener todos los feedbacks
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM feedback');
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener feedbacks:', error);
    res.status(500).json({ error: 'Error al obtener feedbacks' });
  }
});

// Obtener cursos más recomendados con descripción
router.get('/cursos-recomendados', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
  c.id AS curso_id,
  c.titulo AS nombre_curso,
  COALESCE(c.descripcion, 'Este curso es altamente recomendado por nuestros usuarios.') AS descripcion,
  COUNT(f.id) AS cantidad_recomendaciones
FROM curso c
LEFT JOIN feedback f ON f.curso_id = c.id AND LOWER(f.recomendacion) = 'si'
GROUP BY c.id, c.titulo, c.descripcion
HAVING cantidad_recomendaciones > 0
ORDER BY cantidad_recomendaciones DESC
LIMIT 10;
    `);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener cursos recomendados:', error);
    res.status(500).json({ error: 'Error al obtener cursos recomendados' });
  }
});

module.exports = router;