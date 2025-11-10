// Your API URL
const API_URL = 'https://7lxag063f8.execute-api.us-east-1.amazonaws.com/prod';
const S3_BUCKET = 'notes-app-storage-rahul-2025';
const S3_REGION = 'us-east-1';

// Create a new note
async function createNote() {
    const title = document.getElementById('noteTitle').value;
    const content = document.getElementById('noteContent').value;
    const imageFile = document.getElementById('noteImage').files[0];
    
    if (!title || !content) {
        alert('Please fill in both title and content');
        return;
    }
    
    let imageData = null;
    let imageName = null;
    
    // Convert image to base64 if provided
    if (imageFile) {
        try {
            const reader = new FileReader();
            imageData = await new Promise((resolve, reject) => {
                reader.onload = () => resolve(reader.result.split(',')[1]);
                reader.onerror = reject;
                reader.readAsDataURL(imageFile);
            });
            imageName = imageFile.name;
        } catch (error) {
            alert('Error reading image: ' + error.message);
            return;
        }
    }
    
    try {
        const response = await fetch(`${API_URL}/notes`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                title: title,
                content: content,
                imageData: imageData,
                imageName: imageName
            })
        });
        
        if (response.ok) {
            const newNote = await response.json();
            alert('Note created successfully!');
            
            // Clear the form
            document.getElementById('noteTitle').value = '';
            document.getElementById('noteContent').value = '';
            document.getElementById('noteImage').value = '';
            
            // Reload notes
            loadNotes();
        } else {
            alert('Error creating note');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Load all notes
async function loadNotes() {
    try {
        const response = await fetch(`${API_URL}/notes`);
        const notes = await response.json();
        
        console.log('Loaded notes:', notes);
        
        const container = document.getElementById('notesContainer');
        
        if (notes.length === 0) {
            container.innerHTML = '<p>No notes found. Create your first note!</p>';
            return;
        }
        
        container.innerHTML = notes.map(note => `
            <div class="note-card">
                <h3>${note.title}</h3>
                <p>${note.content}</p>
                ${note.imageUrl && note.imageUrl.length > 0 ? `<img src="${note.imageUrl}" alt="Note image" style="max-width: 100%; margin: 10px 0; border-radius: 4px;" onerror="this.style.display='none'">` : ''}
                <button onclick="deleteNote('${note.noteId}')">Delete</button>
            </div>
        `).join('');
        
    } catch (error) {
        document.getElementById('notesContainer').innerHTML = 
            '<p>Error loading notes: ' + error.message + '</p>';
    }
}

// AI Summarize Note
async function summarizeNote() {
    const content = document.getElementById('noteContent').value;
    
    if (!content) {
        alert('Please write some content first!');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/notes/summarize`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                content: content
            })
        });
        
        if (response.ok) {
            const result = await response.json();
            document.getElementById('summaryText').textContent = result.summary;
            document.getElementById('aiSummary').style.display = 'block';
        } else {
            alert('Error generating summary');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Delete a note
async function deleteNote(noteId) {
    if (!confirm('Are you sure you want to delete this note?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/notes/${noteId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            alert('Note deleted successfully!');
            loadNotes();
        } else {
            alert('Error deleting note');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}
