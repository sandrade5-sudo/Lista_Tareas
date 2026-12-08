import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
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
const listContainer = document.getElementById('list-container');

const emptyMessage = document.createElement('p');
emptyMessage.textContent = 'No tienes nada pendiente';
emptyMessage.className = 'message';
listContainer.parentElement.appendChild(emptyMessage);

function showMessage() {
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
  const task = inputBox.value.trim();
  if (!task) {
    alert('Debes de escribir algo!');
    return;
  }

  inputBox.value = '';

  const docRef = await addDoc(tareasRef, {
    Titulo: task,
    completada: false,
    creadaEn: serverTimestamp()
  });

  renderTaskItem({ id: docRef.id, titulo: task, completada: false });
  showMessage();
}

window.addTask = addTask;

listContainer.addEventListener('click', async (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  const taskId = li.dataset.id;

  if (e.target.classList.contains('delete-btn')) {
    li.remove();
    showMessage();
    if (taskId) {
      await deleteDoc(doc(db, "Tareas", taskId));
    }
  } else if (e.target.tagName === 'LI') {
    const isChecked = li.classList.toggle('checked');
    if (taskId) {
      await updateDoc(doc(db, "Tareas", taskId), {
        completada: isChecked
      });
    }
  }
});

async function showTask() {
  listContainer.innerHTML = '';
  const q = query(tareasRef, orderBy("creadaEn", "asc"));
  const snapshot = await getDocs(q);

  snapshot.forEach((docSnap) => {
    const data = docSnap.data();
    renderTaskItem({
      id: docSnap.id,
      titulo: data.Titulo || '',
      completada: Boolean(data.completada)
    });
  });

  showMessage();
}

showTask();
