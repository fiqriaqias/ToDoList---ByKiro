/**
 * TodoList App — app.js
 *
 * Arsitektur: Unidirectional data flow
 *   User Action → State mutation → Storage.save() → full re-render
 *
 * Modul:
 *   State         — data in-memory dan metode mutasi
 *   Storage       — baca/tulis localStorage
 *   Validator     — validasi teks tugas sebelum ditambahkan
 *   Renderer      — semua penulisan DOM dari state
 *   EventHandlers — menghubungkan event DOM ke State + Storage + Renderer
 *   App           — bootstrap: inisialisasi saat DOMContentLoaded
 */

'use strict';

/* ==========================================================================
   State
   Menyimpan daftar tugas in-memory dan filter aktif.
   Semua mutasi data dilakukan melalui metode di objek ini.
   ========================================================================== */

/**
 * @namespace State
 * @description Manajemen state in-memory aplikasi TodoList.
 *   Menyimpan array item tugas dan nilai filter aktif.
 *   Semua perubahan data harus melalui metode di sini — jangan mutasi
 *   `State.items` secara langsung dari luar modul ini.
 */
const State = {
  /**
   * Daftar semua tugas, diurutkan terbaru di atas (newest-first).
   * @type {Array<{id: string, text: string, completed: boolean, createdAt: number}>}
   */
  items: [],

  /**
   * Filter yang sedang aktif.
   * @type {'all' | 'active' | 'completed'}
   */
  filter: 'all',

  /**
   * Menambahkan tugas baru ke awal daftar (prepend / newest-first).
   * Membuat TodoItem dengan id unik, completed: false, dan timestamp saat ini.
   *
   * @param {string} text - Teks deskripsi tugas (sudah divalidasi sebelum dipanggil).
   * @returns {void}
   */
  addItem(text) {
    const id = (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
      ? crypto.randomUUID()
      : Date.now().toString();

    const newItem = {
      id,
      text,
      completed: false,
      createdAt: Date.now(),
    };

    this.items = [newItem, ...this.items];
  },

  /**
   * Membalik status `completed` pada item yang cocok dengan id yang diberikan.
   *
   * @param {string} id - Id unik item yang akan di-toggle.
   * @returns {void}
   */
  toggleItem(id) {
    this.items = this.items.map(function (item) {
      return item.id === id
        ? { id: item.id, text: item.text, completed: !item.completed, createdAt: item.createdAt }
        : item;
    });
  },

  /**
   * Menghapus item dengan id yang diberikan dari daftar.
   *
   * @param {string} id - Id unik item yang akan dihapus.
   * @returns {void}
   */
  deleteItem(id) {
    this.items = this.items.filter(function (item) {
      return item.id !== id;
    });
  },

  /**
   * Menghapus semua item yang sudah selesai (completed === true).
   *
   * @returns {void}
   */
  clearCompleted() {
    this.items = this.items.filter(function (item) {
      return item.completed === false;
    });
  },

  /**
   * Mengubah filter aktif.
   *
   * @param {'all' | 'active' | 'completed'} filter - Nilai filter baru.
   * @returns {void}
   */
  setFilter(filter) {
    this.filter = filter;
  },

  /**
   * Mengembalikan subset dari `State.items` yang sesuai dengan filter aktif.
   *   - 'all'       → semua item
   *   - 'active'    → hanya item dengan completed === false
   *   - 'completed' → hanya item dengan completed === true
   *
   * @returns {Array<{id: string, text: string, completed: boolean, createdAt: number}>}
   */
  getFiltered() {
    if (this.filter === 'active') {
      return this.items.filter(function (item) { return item.completed === false; });
    }
    if (this.filter === 'completed') {
      return this.items.filter(function (item) { return item.completed === true; });
    }
    // 'all' — return everything
    return this.items.slice();
  },
};

/* ==========================================================================
   Storage
   Membaca dan menulis data ke localStorage.
   Menangani error parse dan quota exceeded secara graceful.
   ========================================================================== */

/**
 * @namespace Storage
 * @description Lapisan persistensi data menggunakan localStorage.
 *   Key yang digunakan: 'todolist-app-data'.
 *   Dirancang agar dapat diuji dengan menyuntikkan objek storage pengganti
 *   (injectable storage) di lingkungan Node.js.
 */
const Storage = {
  /** @type {string} Key localStorage yang digunakan untuk menyimpan data. */
  KEY: 'todolist-app-data',

  /**
   * Objek storage yang digunakan untuk operasi baca/tulis.
   * Default-nya adalah `localStorage` browser, tetapi dapat diganti dengan
   * objek kompatibel (misalnya polyfill in-memory) untuk keperluan pengujian.
   *
   * @type {Storage}
   */
  _store: typeof localStorage !== 'undefined' ? localStorage : null,

  /**
   * Memuat daftar tugas dari localStorage.
   *   - Jika key tidak ada, kembalikan { items: [], hasWarning: false }.
   *   - Jika JSON tidak valid atau bukan array, hapus key dan kembalikan { items: [], hasWarning: true }.
   *
   * @returns {{ items: Array<{id: string, text: string, completed: boolean, createdAt: number}>, hasWarning: boolean }}
   */
  load() {
    var raw = this._store.getItem(this.KEY);

    // Key tidak ada — mulai dengan daftar kosong
    if (raw === null) {
      return { items: [], hasWarning: false };
    }

    // Coba parse JSON; tangani data rusak
    var parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (e) {
      // JSON tidak valid — hapus data rusak dan kembalikan warning
      this._store.removeItem(this.KEY);
      return { items: [], hasWarning: true };
    }

    // Hasil parse bukan array — hapus data rusak dan kembalikan warning
    if (!Array.isArray(parsed)) {
      this._store.removeItem(this.KEY);
      return { items: [], hasWarning: true };
    }

    return { items: parsed, hasWarning: false };
  },

  /**
   * Menyimpan daftar tugas ke localStorage sebagai JSON.
   * Membungkus operasi dalam try/catch untuk menangani quota exceeded.
   *
   * @param {Array<{id: string, text: string, completed: boolean, createdAt: number}>} items
   * @returns {{ ok: boolean, error?: string }}
   */
  save(items) {
    try {
      var json = JSON.stringify(items);
      this._store.setItem(this.KEY, json);
      return { ok: true };
    } catch (e) {
      return {
        ok: false,
        error: e && e.message
          ? e.message
          : 'Gagal menyimpan data ke penyimpanan lokal.',
      };
    }
  },
};

/* ==========================================================================
   Validator
   Memvalidasi teks tugas sebelum ditambahkan ke State.
   ========================================================================== */

/**
 * @namespace Validator
 * @description Validasi input teks tugas sebelum ditambahkan.
 *   Aturan validasi:
 *     1. Teks tidak boleh kosong atau hanya berisi spasi.
 *     2. Panjang teks tidak boleh melebihi 500 karakter.
 */
const Validator = {
  /**
   * Memvalidasi teks tugas.
   *
   * @param {string} text - Teks yang akan divalidasi.
   * @returns {{ valid: boolean, error?: string }}
   *   - `{ valid: true }` jika teks lolos validasi.
   *   - `{ valid: false, error: '...' }` jika teks tidak valid, dengan pesan error dalam Bahasa Indonesia.
   */
  validate(text) {
    // Check if text is empty or only whitespace
    if (text.trim().length === 0) {
      return {
        valid: false,
        error: 'Tugas tidak boleh kosong atau hanya berisi spasi.',
      };
    }

    // Check if text exceeds 500 characters
    if (text.length > 500) {
      return {
        valid: false,
        error: 'Tugas tidak boleh melebihi 500 karakter.',
      };
    }

    // Text is valid
    return { valid: true };
  },
};

/* ==========================================================================
   Renderer
   Semua penulisan DOM dilakukan di sini — tidak ada modul lain yang boleh
   memanipulasi DOM secara langsung.
   ========================================================================== */

/**
 * @namespace Renderer
 * @description Bertanggung jawab atas semua pembaruan DOM.
 *   Menerima data dari State dan merender ulang bagian UI yang relevan.
 *   Menggunakan class CSS 'hidden' untuk menampilkan/menyembunyikan elemen
 *   (bukan inline style display:none).
 */
const Renderer = {
  /**
   * Merender ulang seluruh daftar tugas di `#todo-list`.
   * Menghapus konten lama dan membangun ulang dari array items yang diberikan.
   * Menampilkan pesan empty-state jika tidak ada item yang cocok dengan filter.
   *
   * Setiap <li> yang dirender memiliki struktur:
   *   <li class="todo-item [completed]" data-id="{id}">
   *     <input type="checkbox" class="todo-checkbox" [checked] />
   *     <span class="todo-text">{text}</span>
   *     <button class="delete-btn" aria-label="Hapus tugas">✕</button>
   *   </li>
   *
   * @param {Array<{id: string, text: string, completed: boolean, createdAt: number}>} items
   * @param {string} filter - Filter aktif saat ini (untuk keperluan aksesibilitas/label).
   * @returns {void}
   */
  renderList(items, filter) {
    var todoList = document.getElementById('todo-list');
    
    // Clear existing items
    todoList.innerHTML = '';
    
    // If no items, show empty-state message
    if (items.length === 0) {
      var emptyMsg = document.createElement('li');
      emptyMsg.className = 'empty-state';
      emptyMsg.textContent = 'Tidak ada tugas untuk filter ini.';
      todoList.appendChild(emptyMsg);
      return;
    }
    
    // Render each item
    items.forEach(function (item) {
      var li = document.createElement('li');
      li.className = 'todo-item' + (item.completed ? ' completed' : '');
      li.setAttribute('data-id', item.id);
      
      // Create checkbox
      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'todo-checkbox';
      checkbox.checked = item.completed;
      
      // Create text span
      var textSpan = document.createElement('span');
      textSpan.className = 'todo-text';
      textSpan.textContent = item.text;
      
      // Create delete button
      var deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.setAttribute('aria-label', 'Hapus tugas');
      deleteBtn.textContent = '✕';
      
      // Append elements to li
      li.appendChild(checkbox);
      li.appendChild(textSpan);
      li.appendChild(deleteBtn);
      
      // Append li to list
      todoList.appendChild(li);
    });
  },

  /**
   * Memperbarui teks di `#summary-count` dengan jumlah tugas yang belum selesai.
   * Format: "[N] tugas tersisa"
   *
   * @param {Array<{id: string, text: string, completed: boolean, createdAt: number}>} items
   * @returns {void}
   */
  renderSummary(items) {
    var summaryCount = document.getElementById('summary-count');
    
    // Count incomplete items
    var incompleteCount = items.filter(function (item) {
      return item.completed === false;
    }).length;
    
    // Update text
    summaryCount.textContent = incompleteCount + ' tugas tersisa';
  },

  /**
   * Menampilkan atau menyembunyikan `#clear-completed-btn`.
   * Tombol ditampilkan jika ada setidaknya satu item dengan completed === true.
   *
   * @param {Array<{id: string, text: string, completed: boolean, createdAt: number}>} items
   * @returns {void}
   */
  renderClearButton(items) {
    var clearBtn = document.getElementById('clear-completed-btn');
    
    // Check if any item is completed
    var hasCompleted = items.some(function (item) {
      return item.completed === true;
    });
    
    // Show or hide button
    if (hasCompleted) {
      clearBtn.classList.remove('hidden');
    } else {
      clearBtn.classList.add('hidden');
    }
  },

  /**
   * Menampilkan pesan error validasi inline di `#error-msg`.
   * Menghapus class 'hidden' dan mengisi teks pesan.
   *
   * @param {string} message - Pesan error dalam Bahasa Indonesia.
   * @returns {void}
   */
  showError(message) {
    var errorMsg = document.getElementById('error-msg');
    errorMsg.textContent = message;
    errorMsg.classList.remove('hidden');
  },

  /**
   * Menyembunyikan pesan error inline di `#error-msg`.
   * Menambahkan class 'hidden' dan mengosongkan teks.
   *
   * @returns {void}
   */
  clearError() {
    var errorMsg = document.getElementById('error-msg');
    errorMsg.textContent = '';
    errorMsg.classList.add('hidden');
  },

  /**
   * Memperbarui class 'active' pada tombol-tombol `.filter-btn`
   * agar mencerminkan filter yang sedang aktif.
   *
   * @param {'all' | 'active' | 'completed'} filter - Filter yang sedang aktif.
   * @returns {void}
   */
  setActiveFilter(filter) {
    var filterBtns = document.querySelectorAll('.filter-btn');
    
    filterBtns.forEach(function (btn) {
      var btnFilter = btn.getAttribute('data-filter');
      
      if (btnFilter === filter) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  },

  /**
   * Menampilkan banner error penyimpanan yang dapat ditutup di `#storage-error-banner`.
   * Digunakan saat operasi localStorage gagal (misalnya quota exceeded).
   *
   * @param {string} message - Pesan error dalam Bahasa Indonesia.
   * @returns {void}
   */
  showStorageError(message) {
    var banner = document.getElementById('storage-error-banner');
    var errorMsg = document.getElementById('storage-error-msg');
    
    errorMsg.textContent = message;
    banner.classList.remove('hidden');
  },
};

/* ==========================================================================
   EventHandlers
   Menghubungkan event DOM ke State, Storage, dan Renderer.
   Semua event listener didaftarkan melalui EventHandlers.init().
   ========================================================================== */

/**
 * @namespace EventHandlers
 * @description Mendaftarkan semua event listener DOM.
 *   Mengikuti pola unidirectional data flow:
 *     event → State mutation → Storage.save() → Renderer re-render
 *
 *   Event yang ditangani:
 *     - Klik #add-btn dan Enter pada #task-input → tambah tugas
 *     - Input pada #task-input → hapus pesan error
 *     - Delegasi klik pada #todo-list → toggle checkbox, hapus item
 *     - Klik .filter-btn → ubah filter aktif
 *     - Klik #clear-completed-btn → hapus semua tugas selesai (dengan konfirmasi)
 *     - Klik #storage-error-close → tutup banner error storage
 */
const EventHandlers = {
  /**
   * Mendaftarkan semua event listener ke elemen DOM.
   * Dipanggil sekali oleh App.init() saat aplikasi di-bootstrap.
   *
   * @returns {void}
   */
  init() {
    // 6.1: Wire #add-btn click and #task-input Enter keypress
    var addBtn = document.getElementById('add-btn');
    var taskInput = document.getElementById('task-input');

    var handleAddTask = function () {
      var text = taskInput.value;
      var validation = Validator.validate(text);

      if (!validation.valid) {
        Renderer.showError(validation.error);
        return;
      }

      // Add item to state
      State.addItem(text);

      // Save to storage
      var saveResult = Storage.save(State.items);
      if (!saveResult.ok) {
        Renderer.showStorageError(saveResult.error);
        return;
      }

      // Clear input and error on success
      taskInput.value = '';
      Renderer.clearError();

      // Full re-render
      var filtered = State.getFiltered();
      Renderer.renderList(filtered, State.filter);
      Renderer.renderSummary(State.items);
      Renderer.renderClearButton(State.items);
    };

    addBtn.addEventListener('click', handleAddTask);

    taskInput.addEventListener('keypress', function (e) {
      if (e.key === 'Enter') {
        handleAddTask();
      }
    });

    // 6.2: Wire #task-input input event — clear error when user starts typing
    taskInput.addEventListener('input', function () {
      Renderer.clearError();
    });

    // 6.3: Wire #todo-list delegated click for .todo-checkbox
    var todoList = document.getElementById('todo-list');

    todoList.addEventListener('change', function (e) {
      if (e.target.classList.contains('todo-checkbox')) {
        var li = e.target.closest('.todo-item');
        var id = li.getAttribute('data-id');

        // Toggle item in state
        State.toggleItem(id);

        // Save to storage
        var saveResult = Storage.save(State.items);
        if (!saveResult.ok) {
          Renderer.showStorageError(saveResult.error);
          return;
        }

        // Re-render
        var filtered = State.getFiltered();
        Renderer.renderList(filtered, State.filter);
        Renderer.renderSummary(State.items);
        Renderer.renderClearButton(State.items);
      }
    });

    // 6.4: Wire #todo-list delegated click for .delete-btn
    todoList.addEventListener('click', function (e) {
      if (e.target.classList.contains('delete-btn')) {
        var li = e.target.closest('.todo-item');
        var id = li.getAttribute('data-id');

        // Delete item from state
        State.deleteItem(id);

        // Save to storage
        var saveResult = Storage.save(State.items);
        if (!saveResult.ok) {
          Renderer.showStorageError(saveResult.error);
          return;
        }

        // Re-render
        var filtered = State.getFiltered();
        Renderer.renderList(filtered, State.filter);
        Renderer.renderSummary(State.items);
        Renderer.renderClearButton(State.items);
      }
    });

    // 6.5: Wire .filter-btn clicks
    var filterBtns = document.querySelectorAll('.filter-btn');

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var filter = btn.getAttribute('data-filter');

        // Set filter in state
        State.setFilter(filter);

        // Update active filter button
        Renderer.setActiveFilter(filter);

        // Re-render list
        var filtered = State.getFiltered();
        Renderer.renderList(filtered, filter);
      });
    });

    // 6.6: Wire #clear-completed-btn click
    var clearCompletedBtn = document.getElementById('clear-completed-btn');

    clearCompletedBtn.addEventListener('click', function () {
      // Show confirmation dialog
      var confirmed = window.confirm('Hapus semua tugas yang sudah selesai?');

      if (!confirmed) {
        return;
      }

      // Store items before clearing (for potential restore)
      var itemsBeforeClear = State.items.slice();

      // Clear completed items from state
      State.clearCompleted();

      // Save to storage
      var saveResult = Storage.save(State.items);
      if (!saveResult.ok) {
        // Restore items if save fails
        State.items = itemsBeforeClear;
        Renderer.showStorageError(saveResult.error);
        return;
      }

      // Re-render
      var filtered = State.getFiltered();
      Renderer.renderList(filtered, State.filter);
      Renderer.renderSummary(State.items);
      Renderer.renderClearButton(State.items);
    });

    // Wire storage error close button
    var storageErrorClose = document.getElementById('storage-error-close');
    storageErrorClose.addEventListener('click', function () {
      var banner = document.getElementById('storage-error-banner');
      banner.classList.add('hidden');
    });
  },
};

/* ==========================================================================
   App
   Bootstrap aplikasi — dipanggil saat DOMContentLoaded.
   ========================================================================== */

/**
 * @namespace App
 * @description Titik masuk bootstrap aplikasi.
 *   Urutan inisialisasi:
 *     1. Muat data dari Storage ke State.items
 *     2. Render tampilan awal (list, summary, clear button, filter aktif)
 *     3. Daftarkan semua event listener via EventHandlers.init()
 */
const App = {
  /**
   * Menginisialisasi aplikasi:
   *   1. Memuat data tersimpan dari localStorage ke State.items.
   *   2. Merender tampilan awal lengkap.
   *   3. Memasang semua event listener.
   *   4. Menampilkan error storage jika data sebelumnya corrupt.
   *
   * @returns {void}
   */
  init() {
    // 7.1: Load data from storage and check for corrupt data warning
    var loadResult = Storage.load();
    State.items = loadResult.items;
    
    if (loadResult.hasWarning) {
      Renderer.showStorageError('Data tersimpan tidak dapat dibaca. Daftar tugas dimulai dari kosong.');
    }

    // 7.2: Render initial state
    var filtered = State.getFiltered();
    Renderer.renderList(filtered, State.filter);
    Renderer.renderSummary(State.items);
    Renderer.renderClearButton(State.items);
    Renderer.setActiveFilter(State.filter);

    // 7.3: Attach event listeners
    EventHandlers.init();
  },
};

/* ==========================================================================
   Bootstrap — jalankan App.init() saat DOM siap
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  App.init();
});
