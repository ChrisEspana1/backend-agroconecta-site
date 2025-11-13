const express = require('express');
const router = express.Router();
const db = require('../db');


// Obtener promedio de calificaciones por curso
router.get('/promedio-calificaciones', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        c.id AS curso_id,
        c.titulo AS nombre_curso,
        ROUND(AVG(f.contenido), 2) AS promedio_contenido,
        ROUND(AVG(f.claridad), 2) AS promedio_claridad,
        ROUND(AVG(f.metodologia), 2) AS promedio_metodologia
      FROM feedback f
      JOIN curso c ON f.curso_id = c.id
      GROUP BY c.id, c.titulo
    `);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener promedio de calificaciones:', error);
    res.status(500).json({ error: 'Error al obtener promedio de calificaciones' });
  }
});

// Obtener cantidad total de recomendaciones "Sí" por curso
router.get('/recomendaciones', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        c.id AS curso_id,
        c.titulo AS nombre_curso,
        COUNT(*) AS cantidad_recomendaciones
      FROM feedback f
      JOIN curso c ON f.curso_id = c.id
      WHERE LOWER(f.recomendacion) = 'si'
      GROUP BY c.id, c.titulo
      ORDER BY cantidad_recomendaciones DESC
    `);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener recomendaciones:', error);
    res.status(500).json({ error: 'Error al obtener recomendaciones' });
  }
});
// Obtener claridad vs contenido (promedio por curso)
router.get('/claridad-vs-contenido', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        f.curso_id,
        c.titulo AS nombre_curso,
        ROUND(AVG(f.contenido), 2) AS promedio_contenido,
        ROUND(AVG(f.claridad), 2) AS promedio_claridad
      FROM feedback f
      JOIN curso c ON f.curso_id = c.id
      GROUP BY f.curso_id, c.titulo
    `);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener claridad vs contenido:', error);
    res.status(500).json({ error: 'Error al obtener claridad vs contenido' });
  }
});

//obtener claridad vs contenido por id de curso
router.get('/:id/claridad-vs-contenido', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await db.query(`
      SELECT 
        f.curso_id,
        c.titulo AS nombre_curso,
        AVG(f.contenido) AS promedio_contenido,
        AVG(f.claridad) AS promedio_claridad
      FROM feedback f
      JOIN curso c ON f.curso_id = c.id
      WHERE f.curso_id = ?
      GROUP BY f.curso_id, c.titulo
    `, [id]);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener claridad vs contenido:', error);
    res.status(500).json({ error: 'Error al obtener claridad vs contenido' });
  }
});

// Tendencia temporal de calificaciones por curso
router.get('/tendencia-calificaciones', async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 
        c.id AS curso_id,
        c.titulo AS nombre_curso,
        DATE_FORMAT(f.fecha_envio, '%Y-%m') AS mes,
        ROUND(AVG(f.contenido), 2) AS promedio_contenido,
        ROUND(AVG(f.claridad), 2) AS promedio_claridad,
        ROUND(AVG(f.metodologia), 2) AS promedio_metodologia
      FROM feedback f
      JOIN curso c ON f.curso_id = c.id
      GROUP BY c.id, c.titulo, mes
      ORDER BY c.titulo, mes;
    `);
    res.status(200).json(rows);
  } catch (error) {
    console.error('Error al obtener tendencia de calificaciones:', error);
    res.status(500).json({ error: 'Error al obtener tendencia de calificaciones' });
  }
});


module.exports = router;