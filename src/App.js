import React from 'react';
import ProjectManager from './components/ProjectManager';
import TaskManager from './components/TaskManager';

function App() {
  return (
    <div style={{ padding: '20px', fontFamily: '"Inter", system-ui, sans-serif' }}>
      <header style={{ textAlign: 'center', marginBottom: '40px', color: '#2e7d32' }}>
        <h1>Plataforma Central de Gestión</h1>
      </header>
      
      <div style={{ borderBottom: '2px solid #e9ecef', paddingBottom: '20px', marginBottom: '20px' }}>
        <h2 style={{ textAlign: 'center', color: '#495057' }}>Módulo de Proyectos</h2>
        <ProjectManager />
      </div>

      <div>
        <h2 style={{ textAlign: 'center', color: '#495057' }}>Módulo de Tareas</h2>
        <TaskManager />
      </div>
    </div>
  );
}

export default App;