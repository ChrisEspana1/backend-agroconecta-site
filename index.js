const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const cursosRoutes = require('./routes/cursos');
app.use('/api/cursos', cursosRoutes);

const foroRoutes = require('./routes/foro');
app.use('/api/foro', foroRoutes);

const feedbackRoutes = require('./routes/feedback');
app.use('/api/feedback', feedbackRoutes);

const proveedoresRoutes = require('./routes/proveedores');
app.use('/api/proveedores', proveedoresRoutes);

const reportesRoutes = require('./routes/reportes');
app.use('/api/reportes', reportesRoutes);

const newsEventsRoutes = require('./routes/newsEvents');
app.use('/api/news-events', newsEventsRoutes);

const comentariosRoutes = require('./routes/comentarios');
app.use('/api/comentarios', comentariosRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`);
});
