let mahasiswaData = [];
let currentData = []; // data yang sedang ditampilkan (filtered)
let currentPage = 1;
let rowsPerPage = 15;

function loadData() {
  $.getJSON("data.json", function (data) {
    mahasiswaData = data;
    currentData = mahasiswaData; // default semua data
    populateFilters();
    renderTable();
  });
}

function populateFilters() {
  const jurusanSet = new Set(mahasiswaData.map(m => m.jurusan));
  const jurusanSelect = $("#filterJurusan");
  jurusanSelect.empty().append(`<option value="">Semua Jurusan</option>`);
  jurusanSet.forEach(j => {
    jurusanSelect.append(`<option value="${j}">${j}</option>`);
  });
}

function renderTable(page = 1) {
  const tbody = $("#tableBody");
  tbody.empty();

  let start = (page - 1) * rowsPerPage;
  let end = start + rowsPerPage;
  let paginated = currentData.slice(start, end);

  paginated.forEach((mhs, index) => {
    let row = `
      <tr>
        <td>${start + index + 1}</td>
        <td>${mhs.nama}</td>
        <td>${mhs.nim}</td>
        <td>${mhs.angkatan}</td>
        <td>${mhs.yudisium}</td>
        <td>${mhs.wisuda}</td>
        <td>${mhs.periode}</td>
        <td>${mhs.status}</td>
      </tr>
    `;
    tbody.append(row);
  });

  renderPagination();
}

function renderPagination() {
  const totalPages = Math.ceil(currentData.length / rowsPerPage);
  const pagination = $("#pagination");
  pagination.empty();

  if (totalPages <= 1) return; // sembunyikan kalau cuma 1 halaman

  let prevDisabled = currentPage === 1 ? "disabled" : "";
  let nextDisabled = currentPage === totalPages ? "disabled" : "";

  pagination.append(`
    <li class="page-item ${prevDisabled}">
      <a class="page-link" href="#" data-page="${currentPage - 1}">Previous</a>
    </li>
  `);

  for (let i = 1; i <= totalPages; i++) {
    let active = i === currentPage ? "active" : "";
    pagination.append(`
      <li class="page-item ${active}">
        <a class="page-link" href="#" data-page="${i}">${i}</a>
      </li>
    `);
  }

  pagination.append(`
    <li class="page-item ${nextDisabled}">
      <a class="page-link" href="#" data-page="${currentPage + 1}">Next</a>
    </li>
  `);

  $(".page-link").click(function (e) {
    e.preventDefault();
    let newPage = parseInt($(this).data("page"));
    const totalPages = Math.ceil(currentData.length / rowsPerPage);
    if (!isNaN(newPage) && newPage >= 1 && newPage <= totalPages) {
      currentPage = newPage;
      renderTable(currentPage);
    }
  });
}

function applyFilters() {
  const jurusanFilter = $("#filterJurusan").val().toLowerCase();
  const search = $("#searchBox").val().toLowerCase();

  currentData = mahasiswaData.filter(mhs => {
    const matchesJurusan = jurusanFilter === "" || mhs.jurusan.toLowerCase() === jurusanFilter;
    const matchesSearch =
      mhs.nama.toLowerCase().includes(search) ||
      mhs.nim.toLowerCase().includes(search) ||
      mhs.status.toLowerCase().includes(search);
    return matchesJurusan && matchesSearch;
  });

  currentPage = 1; // reset ke halaman awal
  renderTable(currentPage);
}

$(document).ready(function () {
  loadData();
  $("#filterJurusan").on("change", applyFilters);
  $("#searchBox").on("input", applyFilters);
});
