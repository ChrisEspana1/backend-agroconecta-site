// routes/proveedores.js
const express = require('express');
const router = express.Router();
const db = require('../db');

// ==========================
// LISTAR (con filtro opcional por activo)
// GET /api/proveedores?activo=1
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

/**
 * GET /api/proveedores
 * Devuelve TODOS los proveedores sin curso_id ni activo.
 */
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, nombre, contacto, servicio, tipo_contacto FROM proveedor ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Error al listar proveedores:', err);
    res.status(500).json({ error: 'Error al listar proveedores' });
  }
});

/**
 * POST /api/proveedores
 * Crea un proveedor NUEVO (sin curso_id).
 * IMPORTANTE: Asegúrate de que proveedor.curso_id permita NULL o tenga DEFAULT.
 */
router.post('/', async (req, res) => {
  const { nombre, contacto, servicio, tipo_contacto } = req.body;
  if (!nombre || !contacto || !servicio || !tipo_contacto) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  try {
    const [result] = await db.query(
      // Insertamos NULL en curso_id si la columna existe
      'INSERT INTO proveedor (curso_id, nombre, contacto, servicio, tipo_contacto) VALUES (NULL, ?, ?, ?, ?)',
      [nombre, contacto, servicio, tipo_contacto]
    );
    res.status(201).json({ mensaje: 'Proveedor creado', id: result.insertId });
  } catch (err) {
    console.error('Error al crear proveedor:', err);
    res.status(500).json({ error: 'Error al crear proveedor' });
  }
});

/**
 * PUT /api/proveedores/:id
 * Actualiza TODOS los campos del proveedor (excepto id).
 */
router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, contacto, servicio, tipo_contacto } = req.body;

  if (!nombre || !contacto || !servicio || !tipo_contacto) {
    return res.status(400).json({ error: 'Faltan campos obligatorios' });
  }

  try {
    const [result] = await db.query(
      'UPDATE proveedor SET nombre = ?, contacto = ?, servicio = ?, tipo_contacto = ? WHERE id = ?',
      [nombre, contacto, servicio, tipo_contacto, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Proveedor no encontrado' });
    }
    res.json({ mensaje: 'Proveedor actualizado' });
  } catch (err) {
    console.error('Error al actualizar proveedor:', err);
    res.status(500).json({ error: 'Error al actualizar proveedor' });
  }
});

// DELETE /api/proveedores/:id
router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.query('DELETE FROM proveedor WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Proveedor no encontrado' });
    }

    res.json({ mensaje: 'Proveedor eliminado correctamente' });
  } catch (err) {
    console.error('Error al eliminar proveedor:', err);
    res.status(500).json({ error: 'Error al eliminar proveedor' });
  }
});

module.exports = router;