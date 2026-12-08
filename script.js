import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyC2KL3MclB3ljFfEt1y7Uh55azgJjZKNRI",
  authDomain: "lista-tareas-4d368.firebaseapp.com",
  projectId: "lista-tareas-4d368",
  storageBucket: "lista-tareas-4d368.firebasestorage.app",
  messagingSenderId: "374002017926",
  appId: "1:374002017926:web:d39ac72d5beb13f2201307",
  measurementId: "G-GTKSYTS7HC"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const tareasRef = collection(db, "Tareas");

const inputBox = document.getElementById('input-box');
const addBtn = document.getElementById('add-btn');
const listContainer = document.getElementById('list-container');

const emptyMessage = document.createElement('p');
emptyMessage.textContent = 'No tienes nada pendiente';
emptyMessage.className = 'message';
if (listContainer && listContainer.parentElement) {
  listContainer.parentElement.appendChild(emptyMessage);
}

function showMessage() {
  if (!listContainer) return;
  emptyMessage.style.display = listContainer.children.length === 0 ? 'block' : 'none';
}

function renderTaskItem({ id, titulo, completada }) {
  const li = document.createElement('li');
  li.dataset.id = id;
  li.textContent = titulo;
  if (completada) {
    li.classList.add('checked');
  }

  const span = document.createElement('span');
  span.textContent = '\u00d7';
  span.classList.add('delete-btn');
  li.appendChild(span);

  listContainer.appendChild(li);
}

async function addTask() {
  if (!inputBox || !listContainer) return;
  const task = inputBox.value.trim();
  if (!task) {
    alert('Debes de escribir algo!');
    return;
  }

  if (addBtn) addBtn.disabled = true;

  try {
    const docRef = await addDoc(tareasRef, {
      Titulo: task,
      completada: false,
      creadaEn: serverTimestamp()
    });

    inputBox.value = '';
    renderTaskItem({ id: docRef.id, titulo: task, completada: false });
    showMessage();
  } catch (err) {
    console.error('Error al guardar en Firestore:', err);
    alert(`No se pudo guardar la tarea: ${err.message}`);
  } finally {
    if (addBtn) addBtn.disabled = false;
  }
}

window.addTask = addTask;

if (addBtn) {
  addBtn.addEventListener('click', addTask);
}

if (inputBox) {
  inputBox.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      addTask();
    }
  });
}

if (listContainer) {
  listContainer.addEventListener('click', async (e) => {
    const li = e.target.closest('li');
    if (!li) return;
    const taskId = li.dataset.id;

    if (e.target.classList.contains('delete-btn')) {
      li.remove();
      showMessage();
      if (taskId) {
        try {
          await deleteDoc(doc(db, "Tareas", taskId));
        } catch (err) {
          console.error('Error al eliminar en Firestore:', err);
        }
      }
    } else if (e.target.tagName === 'LI') {
      const isChecked = li.classList.toggle('checked');
      if (taskId) {
        try {
          await updateDoc(doc(db, "Tareas", taskId), {
            completada: isChecked
          });
        } catch (err) {
          console.error('Error al actualizar en Firestore:', err);
        }
      }
    }
  });
}

async function showTask() {
  if (!listContainer) return;
  listContainer.innerHTML = '';

  try {
    const snapshot = await getDocs(tareasRef);
    const tareas = [];

    snapshot.forEach((docSnap) => {
      tareas.push({ id: docSnap.id, ...docSnap.data() });
    });

    tareas.sort((a, b) => {
      const tA = a.creadaEn?.toMillis ? a.creadaEn.toMillis() : 0;
      const tB = b.creadaEn?.toMillis ? b.creadaEn.toMillis() : 0;
      return tA - tB;
    });

    tareas.forEach((data) => {
      renderTaskItem({
        id: data.id,
        titulo: data.Titulo || '',
        completada: Boolean(data.completada)
      });
    });
  } catch (err) {
    console.error('Error al cargar tareas de Firestore:', err);
  }

  showMessage();
}

showTask();
