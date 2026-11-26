/**
 * ============================================================
 *  Smart Library Management System – script.js
 *  Subject : CS25C09 – Java Programming
 *  Author  : Student Project
 * ============================================================
 *
 *  Java Concept Mapping
 *  --------------------
 *  1. Classes & Objects        → Book, Member, Library classes
 *  2. Encapsulation            → # private fields with getters/setters
 *  3. Inheritance              → StudentMember & FacultyMember extend Member
 *  4. Polymorphism             → overridden calculateFine(), getBorrowLimit()
 *  5. Abstraction / Interface  → abstract Member + Payable mixin concept
 *  6. Collections              → Array, Map, Set
 *  7. Exception Handling       → try/catch/finally + custom errors
 *  8. Multithreading sim       → setInterval (clock + overdue checker)
 *  9. File I/O simulation      → localStorage JSON save/load
 * ============================================================
 */

'use strict';

/* ============================================================
   JAVA CONCEPT 7: Custom Exception Classes
   Java equivalent:
     class BookNotAvailableError extends Exception { ... }
     class LimitExceededError    extends Exception { ... }
     class DuplicateEntryError   extends Exception { ... }
   ============================================================ */
class BookNotAvailableError extends Error {
  constructor(title) {
    super(`"${title}" is currently not available. All copies are issued.`);
    this.name = 'BookNotAvailableError';
  }
}

class LimitExceededError extends Error {
  constructor(memberName, limit) {
    super(`${memberName} has reached the borrow limit of ${limit} books.`);
    this.name = 'LimitExceededError';
  }
}

class DuplicateEntryError extends Error {
  constructor(type, id) {
    super(`A ${type} with ID "${id}" already exists.`);
    this.name = 'DuplicateEntryError';
  }
}

class AlreadyIssuedError extends Error {
  constructor(memberName, title) {
    super(`${memberName} has already borrowed "${title}".`);
    this.name = 'AlreadyIssuedError';
  }
}

/* ============================================================
   JAVA CONCEPT 1 & 2: Classes and Objects + Encapsulation
   Java equivalent:
     public class Book {
       private String isbn;
       private String title;
       public String getIsbn() { return isbn; }
       public void   setIsbn(String isbn) { this.isbn = isbn; }
     }
   In JavaScript we use # for truly private fields (ES2022).
   ============================================================ */
class Book {
  // Private fields  (Java: private String isbn; ...)
  #isbn;
  #title;
  #author;
  #category;
  #totalCopies;
  #availableCopies;

  constructor(isbn, title, author, category, totalCopies) {
    this.#isbn           = isbn;
    this.#title          = title;
    this.#author         = author;
    this.#category       = category;
    this.#totalCopies    = Number(totalCopies);
    this.#availableCopies = Number(totalCopies);
  }

  // Getters (Java: public String getIsbn())
  get isbn()            { return this.#isbn; }
  get title()           { return this.#title; }
  get author()          { return this.#author; }
  get category()        { return this.#category; }
  get totalCopies()     { return this.#totalCopies; }
  get availableCopies() { return this.#availableCopies; }

  // Setters (Java: public void setTitle(String t))
  set title(v)          { this.#title  = v; }
  set author(v)         { this.#author = v; }
  set category(v)       { this.#category = v; }
  set totalCopies(v)    { this.#totalCopies = Number(v); }
  set availableCopies(v){ this.#availableCopies = Number(v); }

  issueOne() {
    if (this.#availableCopies <= 0) throw new BookNotAvailableError(this.#title);
    this.#availableCopies--;
  }

  returnOne() {
    if (this.#availableCopies < this.#totalCopies) this.#availableCopies++;
  }

  get status() {
    if (this.#availableCopies === 0)                return 'issued';
    if (this.#availableCopies < this.#totalCopies)  return 'partial';
    return 'available';
  }

  /* Java: Serialization / File I/O */
  toJSON() {
    return {
      isbn: this.#isbn,
      title: this.#title,
      author: this.#author,
      category: this.#category,
      totalCopies: this.#totalCopies,
      availableCopies: this.#availableCopies,
    };
  }

  static fromJSON(obj) {
    const b = new Book(obj.isbn, obj.title, obj.author, obj.category, obj.totalCopies);
    b.availableCopies = obj.availableCopies;
    return b;
  }
}

/* ============================================================
   JAVA CONCEPT 5: Abstraction / Interface
   Java equivalent:
     public abstract class Member implements Payable {
       public abstract double calculateFine(long daysOverdue);
       public abstract int    getBorrowLimit();
     }
     interface Payable { double calculateFine(long days); }
   ============================================================ */
class Member {
  // Private fields
  #id;
  #name;
  #email;
  #phone;
  #department;
  #activeBorrows;   // Set — JAVA CONCEPT 6: Collections.Set

  constructor(id, name, email, phone, department) {
    if (new.target === Member) {
      throw new Error('Member is abstract – instantiate StudentMember or FacultyMember');
    }
    this.#id           = id;
    this.#name         = name;
    this.#email        = email;
    this.#phone        = phone;
    this.#department   = department;
    this.#activeBorrows = new Set(); // Java: Set<String> activeBorrows = new HashSet<>();
  }

  // Getters
  get id()            { return this.#id; }
  get name()          { return this.#name; }
  get email()         { return this.#email; }
  get phone()         { return this.#phone; }
  get department()    { return this.#department; }
  get activeBorrows() { return this.#activeBorrows; }

  // Setters
  set name(v)         { this.#name  = v; }
  set email(v)        { this.#email = v; }
  set phone(v)        { this.#phone = v; }

  addBorrow(isbn)    { this.#activeBorrows.add(isbn); }
  removeBorrow(isbn) { this.#activeBorrows.delete(isbn); }
  hasBorrowed(isbn)  { return this.#activeBorrows.has(isbn); }

  /* Abstract methods (Java: abstract keyword)
     Subclasses MUST override these; calling on base class throws. */
  getBorrowLimit()          { throw new Error('getBorrowLimit() must be overridden'); }
  calculateFine(daysOverdue){ throw new Error('calculateFine() must be overridden'); }
  get memberType()          { throw new Error('memberType getter must be overridden'); }

  /* Payable interface behaviour */
  payFine(amount) {
    Library.instance.addFineCollected(amount);
    return `₹${amount.toFixed(2)} fine paid by ${this.#name}`;
  }

  toJSON() {
    return {
      id: this.#id,
      name: this.#name,
      email: this.#email,
      phone: this.#phone,
      department: this.#department,
      activeBorrows: [...this.#activeBorrows],
      memberType: this.memberType,
    };
  }
}

/* ============================================================
   JAVA CONCEPT 3 & 4: Inheritance + Polymorphism
   Java equivalent:
     public class StudentMember extends Member {
       @Override public int    getBorrowLimit()          { return 3; }
       @Override public double calculateFine(long days)  { return days * 2.0; }
     }
   ============================================================ */
class StudentMember extends Member {
  static BORROW_LIMIT  = 3;
  static FINE_PER_DAY  = 2;   // ₹2 per day

  constructor(id, name, email, phone, department) {
    super(id, name, email, phone, department);
  }

  // Polymorphic override
  getBorrowLimit()          { return StudentMember.BORROW_LIMIT; }
  calculateFine(daysOverdue){ return Math.max(0, daysOverdue) * StudentMember.FINE_PER_DAY; }
  get memberType()          { return 'student'; }

  static fromJSON(obj) {
    const m = new StudentMember(obj.id, obj.name, obj.email, obj.phone, obj.department);
    (obj.activeBorrows || []).forEach(isbn => m.addBorrow(isbn));
    return m;
  }
}

class FacultyMember extends Member {
  static BORROW_LIMIT  = 7;
  static FINE_PER_DAY  = 1;   // ₹1 per day (lower rate)

  constructor(id, name, email, phone, department) {
    super(id, name, email, phone, department);
  }

  // Polymorphic override
  getBorrowLimit()          { return FacultyMember.BORROW_LIMIT; }
  calculateFine(daysOverdue){ return Math.max(0, daysOverdue) * FacultyMember.FINE_PER_DAY; }
  get memberType()          { return 'faculty'; }

  static fromJSON(obj) {
    const m = new FacultyMember(obj.id, obj.name, obj.email, obj.phone, obj.department);
    (obj.activeBorrows || []).forEach(isbn => m.addBorrow(isbn));
    return m;
  }
}

/* ============================================================
   Issue Record – tracks one borrow transaction
   ============================================================ */
class IssueRecord {
  #issueId;
  #memberId;
  #bookIsbn;
  #issueDate;
  #dueDate;
  #returned;
  #returnDate;
  #finePaid;

  constructor(issueId, memberId, bookIsbn, issueDate, dueDate) {
    this.#issueId   = issueId;
    this.#memberId  = memberId;
    this.#bookIsbn  = bookIsbn;
    this.#issueDate = issueDate;  // Date object
    this.#dueDate   = dueDate;    // Date object
    this.#returned  = false;
    this.#returnDate = null;
    this.#finePaid  = 0;
  }

  get issueId()   { return this.#issueId; }
  get memberId()  { return this.#memberId; }
  get bookIsbn()  { return this.#bookIsbn; }
  get issueDate() { return this.#issueDate; }
  get dueDate()   { return this.#dueDate; }
  get returned()  { return this.#returned; }
  get returnDate(){ return this.#returnDate; }
  get finePaid()  { return this.#finePaid; }

  get daysOverdue() {
    const now = new Date();
    const diff = Math.floor((now - this.#dueDate) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 0;
  }

  get isOverdue() { return !this.#returned && this.daysOverdue > 0; }

  markReturned(finePaid) {
    this.#returned   = true;
    this.#returnDate = new Date();
    this.#finePaid   = finePaid;
  }

  toJSON() {
    return {
      issueId:    this.#issueId,
      memberId:   this.#memberId,
      bookIsbn:   this.#bookIsbn,
      issueDate:  this.#issueDate.toISOString(),
      dueDate:    this.#dueDate.toISOString(),
      returned:   this.#returned,
      returnDate: this.#returnDate ? this.#returnDate.toISOString() : null,
      finePaid:   this.#finePaid,
    };
  }

  static fromJSON(obj) {
    const r = new IssueRecord(
      obj.issueId, obj.memberId, obj.bookIsbn,
      new Date(obj.issueDate), new Date(obj.dueDate)
    );
    if (obj.returned) r.markReturned(obj.finePaid);
    return r;
  }
}

/* ============================================================
   JAVA CONCEPT 1 & 6: Library class – uses Collections
   Java equivalent:
     public class Library {
       private Map<String, Book>        books   = new HashMap<>();
       private Map<String, Member>      members = new HashMap<>();
       private List<IssueRecord>        issues  = new ArrayList<>();
     }
   ============================================================ */
class Library {
  // Singleton instance (Java: static Library instance;)
  static instance = null;

  // JAVA CONCEPT 6: Collections – Map and Array
  #books         = new Map();   // Java: Map<String, Book>
  #members       = new Map();   // Java: Map<String, Member>
  #issues        = [];          // Java: List<IssueRecord>
  #fineCollected = 0;
  #issueCounter  = 1;

  constructor() {
    if (Library.instance) return Library.instance;
    Library.instance = this;
    this.#loadFromStorage(); // File I/O simulation
  }

  addFineCollected(amount) { this.#fineCollected += amount; this.#saveToStorage(); }
  get fineCollected()      { return this.#fineCollected; }

  /* ---- BOOK OPERATIONS ---- */
  addBook(book) {
    // JAVA CONCEPT 7: Exception Handling – try/catch
    try {
      if (this.#books.has(book.isbn)) throw new DuplicateEntryError('book', book.isbn);
      this.#books.set(book.isbn, book);
      this.#saveToStorage();
      return book;
    } catch (e) {
      if (e instanceof DuplicateEntryError) throw e;
      throw new Error('Failed to add book: ' + e.message);
    } finally {
      // Java: finally block always executes (logging, cleanup)
      console.log(`[Library] addBook() called for ISBN: ${book.isbn}`);
    }
  }

  updateBook(isbn, fields) {
    const book = this.#books.get(isbn);
    if (!book) throw new Error(`Book with ISBN "${isbn}" not found.`);
    if (fields.title)    book.title    = fields.title;
    if (fields.author)   book.author   = fields.author;
    if (fields.category) book.category = fields.category;
    if (fields.totalCopies !== undefined) {
      const diff = Number(fields.totalCopies) - book.totalCopies;
      book.totalCopies     = Number(fields.totalCopies);
      book.availableCopies = Math.max(0, book.availableCopies + diff);
    }
    this.#saveToStorage();
    return book;
  }

  deleteBook(isbn) {
    const book = this.#books.get(isbn);
    if (!book) throw new Error(`Book "${isbn}" not found.`);
    const issuedCount = book.totalCopies - book.availableCopies;
    if (issuedCount > 0) throw new Error(`Cannot delete "${book.title}" – ${issuedCount} cop(ies) are still issued.`);
    this.#books.delete(isbn);
    this.#saveToStorage();
  }

  getBook(isbn)  { return this.#books.get(isbn); }
  getAllBooks()  { return [...this.#books.values()]; }

  searchBooks(query, category) {
    const q = query.toLowerCase();
    return this.getAllBooks().filter(b => {
      const matchQ = !q || b.title.toLowerCase().includes(q) ||
                           b.author.toLowerCase().includes(q) ||
                           b.isbn.toLowerCase().includes(q);
      const matchC = !category || b.category === category;
      return matchQ && matchC;
    });
  }

  /* ---- MEMBER OPERATIONS ---- */
  addMember(member) {
    try {
      if (this.#members.has(member.id)) throw new DuplicateEntryError('member', member.id);
      this.#members.set(member.id, member);
      this.#saveToStorage();
      return member;
    } catch (e) {
      throw e;
    } finally {
      console.log(`[Library] addMember() called for ID: ${member.id}`);
    }
  }

  deleteMember(id) {
    const m = this.#members.get(id);
    if (!m) throw new Error(`Member "${id}" not found.`);
    if (m.activeBorrows.size > 0) throw new Error(`Cannot delete ${m.name} – they have ${m.activeBorrows.size} unreturned book(s).`);
    this.#members.delete(id);
    this.#saveToStorage();
  }

  getMember(id)   { return this.#members.get(id); }
  getAllMembers()  { return [...this.#members.values()]; }

  searchMembers(query, type) {
    const q = query.toLowerCase();
    return this.getAllMembers().filter(m => {
      const matchQ = !q || m.name.toLowerCase().includes(q) || m.id.toLowerCase().includes(q);
      const matchT = !type || m.memberType === type;
      return matchQ && matchT;
    });
  }

  /* ---- ISSUE / RETURN ---- */
  issueBook(memberId, isbn) {
    // JAVA CONCEPT 7: Exception handling with multiple catch blocks
    try {
      const member = this.#members.get(memberId);
      if (!member) throw new Error(`Member ID "${memberId}" not found.`);

      const book = this.#books.get(isbn);
      if (!book)   throw new Error(`Book ISBN "${isbn}" not found.`);

      // Polymorphism: each member type returns its own limit
      if (member.activeBorrows.size >= member.getBorrowLimit()) {
        throw new LimitExceededError(member.name, member.getBorrowLimit());
      }

      if (member.hasBorrowed(isbn)) {
        throw new AlreadyIssuedError(member.name, book.title);
      }

      book.issueOne();  // throws BookNotAvailableError if 0 copies

      const issueDate = new Date();
      // Student: 14-day loan; Faculty: 30-day loan (Polymorphism)
      const loanDays  = member.memberType === 'student' ? 14 : 30;
      const dueDate   = new Date(issueDate.getTime() + loanDays * 86400000);

      const record = new IssueRecord(
        `ISS${String(this.#issueCounter++).padStart(4,'0')}`,
        memberId, isbn, issueDate, dueDate
      );

      member.addBorrow(isbn);
      this.#issues.push(record);
      this.#saveToStorage();
      return { record, book, member };

    } catch (e) {
      if (e instanceof BookNotAvailableError ||
          e instanceof LimitExceededError    ||
          e instanceof AlreadyIssuedError) throw e;
      throw new Error('Issue failed: ' + e.message);
    }
  }

  returnBook(memberId, isbn) {
    try {
      const member = this.#members.get(memberId);
      if (!member) throw new Error(`Member ID "${memberId}" not found.`);

      const book   = this.#books.get(isbn);
      if (!book)   throw new Error(`Book ISBN "${isbn}" not found.`);

      // Find the active issue record (JAVA: Collections.stream().filter(...))
      const record = this.#issues.find(
        r => r.memberId === memberId && r.bookIsbn === isbn && !r.returned
      );
      if (!record) throw new Error(`No active issue found for ${member.name} with book "${book.title}".`);

      // Polymorphism: calculateFine() dispatched based on runtime type
      const fine = member.calculateFine(record.daysOverdue);
      record.markReturned(fine);

      book.returnOne();
      member.removeBorrow(isbn);

      if (fine > 0) member.payFine(fine);

      this.#saveToStorage();
      return { record, book, member, fine };

    } catch (e) {
      throw e;
    }
  }

  getActiveIssues() { return this.#issues.filter(r => !r.returned); }
  getAllIssues()    { return [...this.#issues]; }
  getReturnHistory(){ return this.#issues.filter(r => r.returned); }

  getOverdueIssues() { return this.getActiveIssues().filter(r => r.isOverdue); }

  /* ---- Dashboard stats ---- */
  getStats() {
    const allBooks   = this.getAllBooks();
    const totalCopies     = allBooks.reduce((s,b) => s + b.totalCopies, 0);
    const availableCopies = allBooks.reduce((s,b) => s + b.availableCopies, 0);
    return {
      totalBooks:   allBooks.length,
      totalCopies,
      available:    availableCopies,
      issued:       totalCopies - availableCopies,
      overdue:      this.getOverdueIssues().length,
      members:      this.#members.size,
      fines:        this.#fineCollected,
    };
  }

  /* ============================================================
     JAVA CONCEPT 9: File I/O Simulation via localStorage
     Java equivalent:
       ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream("library.dat"));
       oos.writeObject(library);
     ============================================================ */
  #saveToStorage() {
    try {
      const data = {
        books:         [...this.#books.values()].map(b => b.toJSON()),
        members:       [...this.#members.values()].map(m => m.toJSON()),
        issues:        this.#issues.map(r => r.toJSON()),
        fineCollected: this.#fineCollected,
        issueCounter:  this.#issueCounter,
      };
      localStorage.setItem('smartLibrary', JSON.stringify(data));
    } catch (e) {
      console.error('[Library] Save failed:', e);
    }
  }

  #loadFromStorage() {
    try {
      const raw = localStorage.getItem('smartLibrary');
      if (!raw) return;
      const data = JSON.parse(raw);

      (data.books || []).forEach(b => {
        this.#books.set(b.isbn, Book.fromJSON(b));
      });

      (data.members || []).forEach(m => {
        const member = m.memberType === 'faculty'
          ? FacultyMember.fromJSON(m)
          : StudentMember.fromJSON(m);
        this.#members.set(m.id, member);
      });

      this.#issues        = (data.issues || []).map(r => IssueRecord.fromJSON(r));
      this.#fineCollected = data.fineCollected || 0;
      this.#issueCounter  = data.issueCounter  || 1;
    } catch (e) {
      console.error('[Library] Load failed:', e);
    }
  }

  exportData() {
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      books:   [...this.#books.values()].map(b => b.toJSON()),
      members: [...this.#members.values()].map(m => m.toJSON()),
      issues:  this.#issues.map(r => r.toJSON()),
      stats:   this.getStats(),
    }, null, 2);
  }

  clearAll() {
    this.#books.clear();
    this.#members.clear();
    this.#issues       = [];
    this.#fineCollected = 0;
    this.#issueCounter  = 1;
    localStorage.removeItem('smartLibrary');
  }
}

/* ============================================================
   APPLICATION BOOTSTRAP
   ============================================================ */
const library = new Library();

/* ============================================================
   JAVA CONCEPT 8: Multithreading Simulation
   Java equivalent:
     Thread clockThread = new Thread(() -> {
       while (true) { updateClock(); Thread.sleep(1000); }
     });
     clockThread.setDaemon(true);
     clockThread.start();
   ============================================================ */

// Live Clock Thread (runs every second)
const clockInterval = setInterval(() => {
  const el = document.getElementById('liveClock');
  if (el) {
    const now = new Date();
    el.textContent = now.toLocaleTimeString('en-IN', { hour12: false });
  }
}, 1000);

// Overdue Checker Thread (runs every 30 seconds)
const overdueInterval = setInterval(async () => {
  // Simulating async task (Java: Callable / CompletableFuture)
  await checkOverdue();
}, 30000);

async function checkOverdue() {
  const overdue = library.getOverdueIssues();
  const banner  = document.getElementById('overdueAlert');
  const textEl  = document.getElementById('overdueAlertText');
  if (overdue.length > 0) {
    const names = overdue.map(r => {
      const m = library.getMember(r.memberId);
      const b = library.getBook(r.bookIsbn);
      return `${m ? m.name : r.memberId} (${b ? b.title : r.bookIsbn})`;
    });
    textEl.textContent = names.slice(0,3).join(', ') +
                         (names.length > 3 ? ` +${names.length - 3} more` : '');
    banner.style.display = 'flex';
  } else {
    banner.style.display = 'none';
  }
}

/* ============================================================
   NAVIGATION
   ============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Nav links
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const section = link.dataset.section;
      switchSection(section);
      // Close hamburger on mobile
      document.getElementById('navLinks').classList.remove('open');
    });
  });

  // Hamburger
  document.getElementById('hamburger').addEventListener('click', () => {
    document.getElementById('navLinks').classList.toggle('open');
  });

  // Close modals on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });

  // Initial render
  refreshAll();
  checkOverdue();
});

function switchSection(name) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
  document.getElementById(name).classList.add('active');
  document.querySelector(`.nav-link[data-section="${name}"]`).classList.add('active');

  // Refresh section-specific UI
  if (name === 'dashboard') refreshDashboard();
  if (name === 'books')     renderBooks();
  if (name === 'members')   renderMembers();
  if (name === 'issue')     renderActiveIssues();
  if (name === 'reports')   renderReports();
}

function refreshAll() {
  refreshDashboard();
  renderBooks();
  renderMembers();
  renderActiveIssues();
  renderReports();
}

/* ============================================================
   DASHBOARD
   ============================================================ */
function refreshDashboard() {
  const stats = library.getStats();
  document.getElementById('statTotalBooks').textContent = stats.totalBooks;
  document.getElementById('statAvailable').textContent  = stats.available;
  document.getElementById('statIssued').textContent     = stats.issued;
  document.getElementById('statOverdue').textContent    = stats.overdue;
  document.getElementById('statMembers').textContent    = stats.members;
  document.getElementById('statFines').textContent      = `₹${stats.fines.toFixed(2)}`;

  // Recent issues table (last 5)
  const active = library.getActiveIssues().slice(-5).reverse();
  const tbody  = document.getElementById('recentIssuesTbody');
  tbody.innerHTML = active.length === 0
    ? '<tr><td colspan="4" class="empty-row">No issues yet</td></tr>'
    : active.map(r => {
        const m = library.getMember(r.memberId);
        const b = library.getBook(r.bookIsbn);
        const statusBadge = r.isOverdue
          ? '<span class="badge badge-red">⏰ Overdue</span>'
          : '<span class="badge badge-orange">📤 Issued</span>';
        return `<tr>
          <td>${m ? m.name : r.memberId}</td>
          <td>${b ? b.title : r.bookIsbn}</td>
          <td>${fmtDate(r.dueDate)}</td>
          <td>${statusBadge}</td>
        </tr>`;
      }).join('');

  // Overdue table
  const overdue = library.getOverdueIssues();
  const otbody  = document.getElementById('overdueTbody');
  otbody.innerHTML = overdue.length === 0
    ? '<tr><td colspan="3" class="empty-row">No overdue books</td></tr>'
    : overdue.map(r => {
        const m    = library.getMember(r.memberId);
        const b    = library.getBook(r.bookIsbn);
        const fine = m ? m.calculateFine(r.daysOverdue) : 0;
        return `<tr>
          <td>${m ? m.name : r.memberId}</td>
          <td>${b ? b.title : r.bookIsbn}</td>
          <td class="fw-bold" style="color:var(--danger)">₹${fine.toFixed(2)}</td>
        </tr>`;
      }).join('');
}

/* ============================================================
   BOOKS
   ============================================================ */
function renderBooks() {
  const query    = document.getElementById('bookSearch').value;
  const category = document.getElementById('bookCategoryFilter').value;
  const books    = library.searchBooks(query, category);
  const tbody    = document.getElementById('booksTbody');

  tbody.innerHTML = books.length === 0
    ? '<tr><td colspan="8" class="empty-row">No books found.</td></tr>'
    : books.map(b => {
        const badge = b.status === 'available'
          ? '<span class="badge badge-green">✅ Available</span>'
          : b.status === 'issued'
            ? '<span class="badge badge-red">📤 All Issued</span>'
            : '<span class="badge badge-orange">⚠️ Partial</span>';
        return `<tr>
          <td class="text-muted text-sm">${b.isbn}</td>
          <td><strong>${b.title}</strong></td>
          <td>${b.author}</td>
          <td><span class="badge badge-blue">${b.category}</span></td>
          <td style="text-align:center">${b.totalCopies}</td>
          <td style="text-align:center">${b.availableCopies}</td>
          <td>${badge}</td>
          <td>
            <div class="btn-group">
              <button class="btn btn-sm btn-secondary" onclick="openEditBook('${b.isbn}')">✏️ Edit</button>
              <button class="btn btn-sm btn-danger"    onclick="confirmDelete('book','${b.isbn}')">🗑️</button>
            </div>
          </td>
        </tr>`;
      }).join('');
}

function openEditBook(isbn) {
  const book = library.getBook(isbn);
  if (!book) return;
  document.getElementById('bookModalTitle').textContent = '✏️ Edit Book';
  document.getElementById('bookSubmitBtn').textContent  = 'Update Book';
  document.getElementById('bookEditIsbn').value  = isbn;
  document.getElementById('bookIsbn').value      = book.isbn;
  document.getElementById('bookIsbn').disabled   = true;
  document.getElementById('bookTitle').value     = book.title;
  document.getElementById('bookAuthor').value    = book.author;
  document.getElementById('bookCategory').value  = book.category;
  document.getElementById('bookCopies').value    = book.totalCopies;
  document.getElementById('bookFormError').style.display = 'none';
  openModal('bookModal');
}

function handleBookSubmit(e) {
  e.preventDefault();
  const editIsbn = document.getElementById('bookEditIsbn').value;
  const errEl    = document.getElementById('bookFormError');
  errEl.style.display = 'none';

  try {
    if (editIsbn) {
      library.updateBook(editIsbn, {
        title:      document.getElementById('bookTitle').value.trim(),
        author:     document.getElementById('bookAuthor').value.trim(),
        category:   document.getElementById('bookCategory').value,
        totalCopies: document.getElementById('bookCopies').value,
      });
      showToast('Book updated successfully!', 'success');
    } else {
      const book = new Book(
        document.getElementById('bookIsbn').value.trim(),
        document.getElementById('bookTitle').value.trim(),
        document.getElementById('bookAuthor').value.trim(),
        document.getElementById('bookCategory').value,
        document.getElementById('bookCopies').value,
      );
      library.addBook(book);
      showToast(`"${book.title}" added to library!`, 'success');
    }
    closeModal('bookModal');
    resetBookForm();
    renderBooks();
    refreshDashboard();
  } catch (err) {
    errEl.textContent    = `❌ ${err.message}`;
    errEl.style.display  = 'block';
  }
}

function resetBookForm() {
  document.getElementById('bookForm').reset();
  document.getElementById('bookEditIsbn').value  = '';
  document.getElementById('bookIsbn').disabled   = false;
  document.getElementById('bookModalTitle').textContent = '➕ Add New Book';
  document.getElementById('bookSubmitBtn').textContent  = 'Add Book';
  document.getElementById('bookFormError').style.display = 'none';
}

/* ============================================================
   MEMBERS
   ============================================================ */
function renderMembers() {
  const query   = document.getElementById('memberSearch').value;
  const type    = document.getElementById('memberTypeFilter').value;
  const members = library.searchMembers(query, type);
  const tbody   = document.getElementById('membersTbody');

  tbody.innerHTML = members.length === 0
    ? '<tr><td colspan="8" class="empty-row">No members found.</td></tr>'
    : members.map(m => {
        const typeBadge = m.memberType === 'student'
          ? '<span class="badge badge-blue">🎓 Student</span>'
          : '<span class="badge badge-purple">🏫 Faculty</span>';
        return `<tr>
          <td class="text-muted text-sm">${m.id}</td>
          <td><strong>${m.name}</strong><br><span class="text-muted text-sm">${m.email}</span></td>
          <td>${typeBadge}</td>
          <td class="text-muted text-sm">${m.department}</td>
          <td style="text-align:center">${m.getBorrowLimit()}</td>
          <td style="text-align:center">${m.activeBorrows.size}</td>
          <td>₹${m.memberType === 'student' ? StudentMember.FINE_PER_DAY : FacultyMember.FINE_PER_DAY}/day</td>
          <td>
            <button class="btn btn-sm btn-danger" onclick="confirmDelete('member','${m.id}')">🗑️</button>
          </td>
        </tr>`;
      }).join('');
}

function handleStudentSubmit(e) {
  e.preventDefault();
  const errEl = document.getElementById('stuFormError');
  errEl.style.display = 'none';
  try {
    if (!/^\d{10}$/.test(document.getElementById('stuPhone').value.trim())) {
      throw new Error('Phone number must be exactly 10 digits.');
    }
    const student = new StudentMember(
      document.getElementById('stuId').value.trim().toUpperCase(),
      document.getElementById('stuName').value.trim(),
      document.getElementById('stuEmail').value.trim(),
      document.getElementById('stuPhone').value.trim(),
      document.getElementById('stuDept').value.trim(),
    );
    library.addMember(student);
    showToast(`Student "${student.name}" registered!`, 'success');
    closeModal('studentModal');
    document.getElementById('studentForm').reset();
    renderMembers();
    refreshDashboard();
  } catch (err) {
    errEl.textContent   = `❌ ${err.message}`;
    errEl.style.display = 'block';
  }
}

function handleFacultySubmit(e) {
  e.preventDefault();
  const errEl = document.getElementById('facFormError');
  errEl.style.display = 'none';
  try {
    if (!/^\d{10}$/.test(document.getElementById('facPhone').value.trim())) {
      throw new Error('Phone number must be exactly 10 digits.');
    }
    const faculty = new FacultyMember(
      document.getElementById('facId').value.trim().toUpperCase(),
      document.getElementById('facName').value.trim(),
      document.getElementById('facEmail').value.trim(),
      document.getElementById('facPhone').value.trim(),
      document.getElementById('facDept').value.trim(),
    );
    library.addMember(faculty);
    showToast(`Faculty "${faculty.name}" registered!`, 'success');
    closeModal('facultyModal');
    document.getElementById('facultyForm').reset();
    renderMembers();
    refreshDashboard();
  } catch (err) {
    errEl.textContent   = `❌ ${err.message}`;
    errEl.style.display = 'block';
  }
}

/* ============================================================
   ISSUE / RETURN
   ============================================================ */
function handleIssue(e) {
  e.preventDefault();
  const memberId  = document.getElementById('issueMemberId').value.trim().toUpperCase();
  const isbn      = document.getElementById('issueBookIsbn').value.trim();
  const errEl     = document.getElementById('issueError');
  const prevEl    = document.getElementById('issuePreview');
  errEl.style.display  = 'none';
  prevEl.style.display = 'none';

  try {
    const { record, book, member } = library.issueBook(memberId, isbn);
    prevEl.innerHTML = `
      <p>✅ <strong>Issue Successful!</strong></p>
      <p>📚 <strong>Book:</strong> ${book.title}</p>
      <p>👤 <strong>Member:</strong> ${member.name} (${member.memberType})</p>
      <p>📅 <strong>Issue Date:</strong> ${fmtDate(record.issueDate)}</p>
      <p>⏰ <strong>Due Date:</strong> ${fmtDate(record.dueDate)}</p>
      <p>🔑 <strong>Issue ID:</strong> ${record.issueId}</p>
    `;
    prevEl.style.display = 'block';
    document.getElementById('issueForm').reset();
    showToast(`Book issued to ${member.name} successfully!`, 'success');
    refreshAll();
  } catch (err) {
    errEl.textContent   = `❌ ${err.message}`;
    errEl.style.display = 'block';
  }
}

function handleReturn(e) {
  e.preventDefault();
  const memberId = document.getElementById('returnMemberId').value.trim().toUpperCase();
  const isbn     = document.getElementById('returnBookIsbn').value.trim();
  const errEl    = document.getElementById('returnError');
  const prevEl   = document.getElementById('returnPreview');
  errEl.style.display  = 'none';
  prevEl.style.display = 'none';

  try {
    const { record, book, member, fine } = library.returnBook(memberId, isbn);
    const fineMsg = fine > 0
      ? `<p>💰 <strong>Fine Charged:</strong> <span style="color:var(--danger);font-weight:700">₹${fine.toFixed(2)}</span> (${record.daysOverdue} day(s) overdue)</p>`
      : `<p>✅ <strong>No fine</strong> – returned on time!</p>`;
    prevEl.innerHTML = `
      <p>✅ <strong>Return Successful!</strong></p>
      <p>📚 <strong>Book:</strong> ${book.title}</p>
      <p>👤 <strong>Member:</strong> ${member.name}</p>
      <p>📅 <strong>Returned On:</strong> ${fmtDate(record.returnDate)}</p>
      ${fineMsg}
    `;
    prevEl.style.display = 'block';
    document.getElementById('returnForm').reset();
    showToast(fine > 0 ? `Returned with ₹${fine.toFixed(2)} fine!` : 'Book returned successfully!', fine > 0 ? 'warning' : 'success');
    refreshAll();
  } catch (err) {
    errEl.textContent   = `❌ ${err.message}`;
    errEl.style.display = 'block';
  }
}

function renderActiveIssues() {
  const issues = library.getActiveIssues();
  const tbody  = document.getElementById('activeIssuesTbody');

  tbody.innerHTML = issues.length === 0
    ? '<tr><td colspan="7" class="empty-row">No active issues.</td></tr>'
    : issues.map(r => {
        const m    = library.getMember(r.memberId);
        const b    = library.getBook(r.bookIsbn);
        const fine = m ? m.calculateFine(r.daysOverdue) : 0;
        const badge = r.isOverdue
          ? '<span class="badge badge-red">⏰ Overdue</span>'
          : '<span class="badge badge-orange">📤 Issued</span>';
        return `<tr>
          <td class="text-sm text-muted">${r.issueId}</td>
          <td>${m ? m.name : r.memberId}</td>
          <td>${b ? b.title : r.bookIsbn}</td>
          <td>${fmtDate(r.issueDate)}</td>
          <td>${fmtDate(r.dueDate)}</td>
          <td style="color:var(--danger);font-weight:600">${fine > 0 ? '₹'+fine.toFixed(2) : '—'}</td>
          <td>${badge}</td>
        </tr>`;
      }).join('');
}

/* ============================================================
   REPORTS
   ============================================================ */
function renderReports() {
  // Category breakdown
  const catEl    = document.getElementById('categoryReport');
  const allBooks = library.getAllBooks();
  const catMap   = {};   // Java: Map<String, Integer>
  allBooks.forEach(b => { catMap[b.category] = (catMap[b.category] || 0) + 1; });
  catEl.innerHTML = Object.entries(catMap).length === 0
    ? '<p class="text-muted">No data.</p>'
    : Object.entries(catMap).sort((a,b) => b[1]-a[1]).map(([cat, cnt]) =>
        `<div class="report-row">
           <span>${cat}</span>
           <span class="report-value">${cnt} book(s)</span>
         </div>`
      ).join('');

  // Members summary
  const memEl     = document.getElementById('memberReport');
  const students  = library.getAllMembers().filter(m => m.memberType === 'student');
  const faculty   = library.getAllMembers().filter(m => m.memberType === 'faculty');
  memEl.innerHTML = `
    <div class="report-row"><span>🎓 Students</span><span class="report-value">${students.length}</span></div>
    <div class="report-row"><span>🏫 Faculty</span><span class="report-value">${faculty.length}</span></div>
    <div class="report-row"><span>📤 Active Borrows (Students)</span><span class="report-value">${students.reduce((s,m)=>s+m.activeBorrows.size,0)}</span></div>
    <div class="report-row"><span>📤 Active Borrows (Faculty)</span><span class="report-value">${faculty.reduce((s,m)=>s+m.activeBorrows.size,0)}</span></div>
    <div class="report-row"><span>🚨 Overdue</span><span class="report-value" style="color:var(--danger)">${library.getOverdueIssues().length}</span></div>
  `;

  // Fine summary
  const fineEl   = document.getElementById('fineReport');
  const stats    = library.getStats();
  const history  = library.getReturnHistory();
  const pendingFine = library.getActiveIssues().reduce((s,r) => {
    const m = library.getMember(r.memberId);
    return s + (m ? m.calculateFine(r.daysOverdue) : 0);
  }, 0);
  fineEl.innerHTML = `
    <div class="report-row"><span>💰 Total Collected</span><span class="report-value">₹${stats.fines.toFixed(2)}</span></div>
    <div class="report-row"><span>⏳ Pending Fines</span><span class="report-value" style="color:var(--warning)">₹${pendingFine.toFixed(2)}</span></div>
    <div class="report-row"><span>📋 Total Transactions</span><span class="report-value">${library.getAllIssues().length}</span></div>
    <div class="report-row"><span>✅ Total Returns</span><span class="report-value">${history.length}</span></div>
  `;

  // Return history
  const histEl = document.getElementById('historyTbody');
  histEl.innerHTML = history.length === 0
    ? '<tr><td colspan="4" class="empty-row">No returns yet.</td></tr>'
    : history.slice().reverse().map(r => {
        const m = library.getMember(r.memberId);
        const b = library.getBook(r.bookIsbn);
        return `<tr>
          <td>${m ? m.name : r.memberId}</td>
          <td>${b ? b.title : r.bookIsbn}</td>
          <td>${r.returnDate ? fmtDate(r.returnDate) : '—'}</td>
          <td style="color:var(--danger);font-weight:600">${r.finePaid > 0 ? '₹'+r.finePaid.toFixed(2) : '—'}</td>
        </tr>`;
      }).join('');
}

/* ============================================================
   MODALS & CONFIRM DELETE
   ============================================================ */
function openModal(id) {
  document.getElementById(id).classList.add('open');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
  if (id === 'bookModal') resetBookForm();
}

let _pendingDelete = null;

function confirmDelete(type, id) {
  _pendingDelete = { type, id };
  const entity = type === 'book' ? library.getBook(id) : library.getMember(id);
  const name   = entity ? (entity.title || entity.name) : id;
  document.getElementById('confirmMessage').textContent =
    `Delete ${type} "${name}"? This action cannot be undone.`;
  openModal('confirmModal');
  document.getElementById('confirmDeleteBtn').onclick = executeDelete;
}

function executeDelete() {
  if (!_pendingDelete) return;
  const { type, id } = _pendingDelete;
  _pendingDelete = null;
  closeModal('confirmModal');
  try {
    if (type === 'book')   library.deleteBook(id);
    if (type === 'member') library.deleteMember(id);
    showToast(`${type.charAt(0).toUpperCase()+type.slice(1)} deleted.`, 'info');
    renderBooks();
    renderMembers();
    refreshDashboard();
    renderReports();
  } catch (err) {
    showToast(`❌ ${err.message}`, 'error');
  }
}

/* ============================================================
   EXPORT & CLEAR
   ============================================================ */
function exportReport() {
  const data = library.exportData();
  const blob = new Blob([data], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `library_export_${new Date().toISOString().slice(0,10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Report exported as JSON!', 'success');
}

function clearAllData() {
  if (!confirm('⚠️ This will permanently delete ALL books, members, and records. Continue?')) return;
  library.clearAll();
  refreshAll();
  showToast('All data cleared.', 'info');
}

/* ============================================================
   TOAST HELPER
   ============================================================ */
function showToast(message, type = 'info', duration = 3500) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className   = `toast ${type} show`;
  setTimeout(() => { toast.className = 'toast'; }, duration);
}

/* ============================================================
   DATE HELPER
   ============================================================ */
function fmtDate(date) {
  if (!date) return '—';
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

/* ============================================================
   LOAD SAMPLE DATA (runs only if DB is empty)
   ============================================================ */
function loadSampleData() {
  if (library.getAllBooks().length > 0) return; // already has data

  // Sample Books
  const sampleBooks = [
    new Book('978-0-13-110362-7', 'The C Programming Language', 'Kernighan & Ritchie', 'Technology', 3),
    new Book('978-0-13-468599-1', 'Java: The Complete Reference', 'Herbert Schildt', 'Technology', 5),
    new Book('978-0-13-235088-4', 'Clean Code', 'Robert C. Martin', 'Technology', 2),
    new Book('978-0-20-163361-0', 'The Pragmatic Programmer', 'Hunt & Thomas', 'Technology', 2),
    new Book('978-0-14-028329-7', 'To Kill a Mockingbird', 'Harper Lee', 'Fiction', 4),
    new Book('978-0-14-317749-5', 'Sapiens', 'Yuval Noah Harari', 'History', 3),
    new Book('978-0-13-110362-0', 'Introduction to Algorithms', 'CLRS', 'Mathematics', 2),
    new Book('978-0-13-601970-1', 'Operating System Concepts', 'Silberschatz', 'Technology', 3),
  ];
  sampleBooks.forEach(b => library.addBook(b));

  // Sample Members
  const stu1 = new StudentMember('STU001', 'Arjun Sharma',   'arjun@college.edu',  '9876543210', 'Computer Science');
  const stu2 = new StudentMember('STU002', 'Priya Patel',    'priya@college.edu',  '9123456789', 'Information Technology');
  const fac1 = new FacultyMember('FAC001', 'Dr. R. Kumar',   'rkumar@college.edu', '9988776655', 'Computer Science');
  const fac2 = new FacultyMember('FAC002', 'Prof. S. Nair',  'snair@college.edu',  '9876501234', 'Mathematics');

  [stu1, stu2, fac1, fac2].forEach(m => library.addMember(m));

  showToast('Sample data loaded! Try issuing books.', 'info', 4000);
  refreshAll();
}

// Auto-load sample data on first visit
loadSampleData();
