const DB_NAME = 'AppEditorDB';
const STORE_NAME = 'versionen';

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
          keyPath: 'id',
          autoIncrement: true
        });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveVersion(fileName, data) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');

    const request = transaction.objectStore(STORE_NAME).add({
      fileName,
      data,
      updatedAt: new Date().toISOString()
    });

    transaction.oncomplete = () => {
      const versionId = request.result;
      db.close();
      resolve(versionId);
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

export async function loadLatestVersion() {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).openCursor(null, 'prev');

    request.onsuccess = () => {
      const cursor = request.result;

      if (cursor) {
        resolve(cursor.value);
      } else {
        resolve(null);
      }

      db.close();
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}


export async function loadVersions() {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).getAll();

    request.onsuccess = () => {
      const versions = request.result.sort((a, b) => b.id - a.id);
      resolve(versions);
      db.close();
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}


export async function deleteVersion(id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(Number(id));

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };

    transaction.onabort = () => {
      db.close();
      reject(transaction.error || new Error('Die Löschung wurde abgebrochen.'));
    };
  });
}

export async function loadVersion(id) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).get(Number(id));

    request.onsuccess = () => {
      resolve(request.result ?? null);
      db.close();
    };

    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}
