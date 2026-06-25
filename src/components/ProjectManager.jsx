import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import SimpleReactValidator from 'simple-react-validator';
import { db, functions } from '../firebase';

const styles = {
  container: { maxWidth: 960, margin: '0 auto', padding: 32, fontFamily: '"Inter", system-ui, sans-serif', color: '#1a1a2e' },
  button: { padding: '10px 20px', background: '#2e7d32', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', marginBottom: 20 },
  form: { display: 'flex', flexDirection: 'column', gap: 15, background: '#f8f9fa', padding: 20, borderRadius: 8, marginBottom: 20 },
  input: { padding: 10, border: '1px solid #ccc', borderRadius: 4 },
  error: { color: '#d32f2f', fontSize: 12, marginTop: -10 },
  emptyState: { textAlign: 'center', color: '#999', padding: 60, background: '#f8f9fa', borderRadius: 12 },
  card: { display: 'flex', justifyContent: 'space-between', padding: '16px 20px', background: '#fff', border: '1px solid #e9ecef', borderRadius: 10, marginBottom: 10 },
  deleteBtn: { background: '#d32f2f', color: 'white', border: 'none', padding: '5px 10px', borderRadius: 4, cursor: 'pointer' }
};

const ProjectManager = () => {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [, forceUpdate] = useState(); // Necesario para forzar el re-render del validador

  // 1. Instanciar el validador
  const validator = useRef(new SimpleReactValidator({
    messages: {
      required: 'Este campo es obligatorio.',
      min: 'Debe tener al menos :min caracteres.'
    }
  }));

  // 2. Fetching de datos desde Firestore en tiempo real
  useEffect(() => {
    const unsubscribe = db.collection('projects').onSnapshot((snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setProjects(data);
    });
    return () => unsubscribe();
  }, []);

  // 3. Manejo del formulario (Axios y Firestore)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validator.current.allValid()) {
      try {
        // Simulación de API con Axios
        const apiResponse = await axios.get('https://jsonplaceholder.typicode.com/posts/1');
        const externalData = apiResponse.data.title;

        // Guardar en Firestore
        await db.collection('projects').add({
          name,
          description,
          externalMetadata: externalData
        });

        // Limpiar formulario
        setName('');
        setDescription('');
        setShowForm(false);
        validator.current.hideMessages();
      } catch (error) {
        console.error("Error al guardar:", error);
      }
    } else {
      validator.current.showMessages();
      forceUpdate(1); // Forzar re-render para mostrar los errores
    }
  };

  // 4. Invocar Firebase Function para eliminar
  const handleDelete = async (docId) => {
    try {
      const deleteItem = functions.httpsCallable('deleteItem');
      await deleteItem({ collectionName: 'projects', docId });
    } catch (error) {
      console.error("Error al eliminar:", error);
    }
  };

  return (
    <div style={styles.container}>
      {/* Renderizado Condicional: Botón para mostrar/ocultar formulario */}
      <button style={styles.button} onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Cancelar' : 'Agregar Proyecto'}
      </button>

      {/* Renderizado Condicional: Formulario */}
      {showForm && (
        <form style={styles.form} onSubmit={handleSubmit}>
          <input 
            style={styles.input} 
            placeholder="Nombre del proyecto" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
          />
          {validator.current.message('nombre', name, 'required', { className: 'error-msg' })}
          {validator.current.message('nombre', name, 'required') && <span style={styles.error}>{validator.current.message('nombre', name, 'required')}</span>}

          <input 
            style={styles.input} 
            placeholder="Descripción (mínimo 10 caracteres)" 
            value={description} 
            onChange={(e) => setDescription(e.target.value)} 
          />
          {validator.current.message('descripción', description, 'required|min:10')}
          {validator.current.message('descripción', description, 'required|min:10') && <span style={styles.error}>{validator.current.message('descripción', description, 'required|min:10')}</span>}

          <button style={styles.button} type="submit">Guardar Proyecto</button>
        </form>
      )}

      {/* Renderizado Condicional y Listas (map) con Fragments */}
      {projects.length === 0 ? (
        <div style={styles.emptyState}>No hay proyectos</div>
      ) : (
        projects.map((project) => (
          <React.Fragment key={project.id}>
            <div style={styles.card}>
              <div>
                <h3 style={{ margin: '0 0 5px 0' }}>{project.name}</h3>
                <p style={{ margin: 0, fontSize: 14, color: '#555' }}>{project.description}</p>
                <small style={{ color: '#888' }}>Meta: {project.externalMetadata}</small>
              </div>
              <button style={styles.deleteBtn} onClick={() => handleDelete(project.id)}>Eliminar</button>
            </div>
          </React.Fragment>
        ))
      )}
    </div>
  );
};

export default ProjectManager;