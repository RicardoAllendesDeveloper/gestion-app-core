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

const TaskManager = () => {
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [, forceUpdate] = useState();

  // 1. Instanciar validador con regla personalizada para fechas HTML5
  const validator = useRef(new SimpleReactValidator({
    messages: {
      required: 'Este campo es obligatorio.',
    },
    validators: {
      fechaValida: {  // Creamos nuestra propia regla
        message: 'Debe ingresar una fecha válida.',
        rule: (val) => {
          // Verifica que el valor exista y sea una fecha reconocible por JavaScript
          return val && !isNaN(Date.parse(val));
        }
      }
    }
  }));

  // 2. Fetching de tareas desde Firestore
  useEffect(() => {
    const unsubscribe = db.collection('tasks').onSnapshot((snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTasks(data);
    });
    return () => unsubscribe();
  }, []);

  // 3. Envío del formulario y consumo de Axios
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validator.current.allValid()) {
      try {
        // Axios: Simulando obtención de prioridad sugerida (usando el ID del post como número de prioridad)
        const apiResponse = await axios.get('https://jsonplaceholder.typicode.com/posts/2');
        const suggestedPriority = `Nivel ${apiResponse.data.id} (Sugerida)`;

        // Guardar en colección 'tasks'
        await db.collection('tasks').add({
          name,
          dueDate,
          priority: suggestedPriority
        });

        setName('');
        setDueDate('');
        setShowForm(false);
        validator.current.hideMessages();
      } catch (error) {
        console.error("Error al guardar tarea:", error);
      }
    } else {
      validator.current.showMessages();
      forceUpdate(1);
    }
  };

  // 4. Invocación de Firebase Functions
  const handleDelete = async (docId) => {
    try {
      const deleteItem = functions.httpsCallable('deleteItem');
      // Reutilizamos la función backend pasándole la colección correspondiente
      await deleteItem({ collectionName: 'tasks', docId });
    } catch (error) {
      console.error("Error al eliminar tarea:", error);
    }
  };

  return (
    <div style={styles.container}>
      <button style={styles.button} onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Cancelar' : 'Agregar Tarea'}
      </button>

      {showForm && (
        <form style={styles.form} onSubmit={handleSubmit}>
          <input 
            style={styles.input} 
            placeholder="Nombre de la tarea" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
          />
          {validator.current.message('nombre', name, 'required') && <span style={styles.error}>{validator.current.message('nombre', name, 'required')}</span>}

          <input 
            type="date"
            style={styles.input} 
            value={dueDate} 
            onChange={(e) => setDueDate(e.target.value)} 
          />
          {/* Cambiamos 'date' por 'fechaValida' */}
          {validator.current.message('fecha', dueDate, 'required|fechaValida')}
          {validator.current.message('fecha', dueDate, 'required|fechaValida') && <span style={styles.error}>{validator.current.message('fecha', dueDate, 'required|fechaValida')}</span>}

          <button style={styles.button} type="submit">Guardar Tarea</button>
        </form>
      )}

      {tasks.length === 0 ? (
        <div style={styles.emptyState}>No hay tareas pendientes</div>
      ) : (
        tasks.map((task) => (
          <React.Fragment key={task.id}>
            <div style={styles.card}>
              <div>
                <h3 style={{ margin: '0 0 5px 0' }}>{task.name}</h3>
                <p style={{ margin: 0, fontSize: 14, color: '#555' }}>Límite: {task.dueDate}</p>
                <small style={{ color: '#888' }}>Prioridad: {task.priority}</small>
              </div>
              <button style={styles.deleteBtn} onClick={() => handleDelete(task.id)}>Eliminar</button>
            </div>
          </React.Fragment>
        ))
      )}
    </div>
  );
};

export default TaskManager;