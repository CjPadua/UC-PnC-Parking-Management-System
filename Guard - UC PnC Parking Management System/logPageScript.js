// necessary imports for firebase
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js'
import {getDatabase, onValue, ref, set} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js'

// this is where you paste the link from realtime database
const appSettings = {
  databaseURL:
      'https://uc-parking-management-system-default-rtdb.asia-southeast1.firebasedatabase.app/'
}

const app = initializeApp(appSettings)
const database = getDatabase(app)

let parkingRecords = [];
let parkingRecordsToday;
let yearsWithRecord = [];
let monthsOfTheYearWithRecord = [];
let daysOfTheMonthAndYearWithRecord = [];
let currentDate = '';
let formattedCurrentDate = '';
let currentYear = '';
let currentMonth = '';
let currentDay = '';
let currentTime = '';
let sort_asc = true;
let currentStatus = '';
let selectedYear;
let selectedMonth;
let selectedDay;

const yearSelect = document.getElementById('year-select');
const monthSelect = document.getElementById('month-select');
const daySelect = document.getElementById('day-select');
const logTable = document.getElementById('log-table');
const exportButton = document.getElementById('export-button');

let table_headings = document.querySelectorAll('th');
let table_rows = document.querySelectorAll('tbody tr');

updateDateAndTime();

// create references
const parkingRecordsDB = ref(database, 'parkingRecords');
const currentStatusDB = ref(database, 'currentStatus');

function buildSheetFromTableWithCustomExport(table) {
  const data = [];
  const rows = table.querySelectorAll('tr');

  rows.forEach(row => {
    const rowData = [];
    const cells = row.querySelectorAll('th, td');
    cells.forEach(cell => {
      const exportValue = cell.dataset.export || cell.textContent.trim();
      rowData.push(exportValue);
    });
    data.push(rowData);
  });

  return XLSX.utils.aoa_to_sheet(data);
}

exportButton.onclick = () => {
  const ws = buildSheetFromTableWithCustomExport(
      logTable);  // convert HTML table to worksheet
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');

  XLSX.writeFile(
      wb,
      `${selectedYear}-${selectedMonth}-${selectedDay} DangalSpot Record.xlsx`);
};

daySelect.addEventListener('change', function() {
  selectedYear = yearSelect.value;
  selectedMonth = monthSelect.value;
  selectedDay = daySelect.value

  displayRecordsIntoTable(selectedYear, selectedMonth, selectedDay);
})

// runs if a students goes in or out
onValue(parkingRecordsDB, function(snapshot) {
  // check first if database is not empty
  if (snapshot.exists()) {
    // fetch the parking records
    parkingRecords = Object.entries(snapshot.val())

    yearsWithRecord = Object.keys(snapshot.val())

    yearSelect.innerHTML = '';
    monthSelect.innerHTML = '';
    daySelect.innerHTML = '';

    // load the years with record into the years select
    for (let year = 0; year < yearsWithRecord.length; year++) {
      const option = document.createElement('option');
      option.value = yearsWithRecord[year];
      option.text = yearsWithRecord[year];

      if (currentYear == yearsWithRecord[year]) {
        option.selected = true;
      }

      yearSelect.appendChild(option);
    }

    selectedYear = yearSelect.value;
    loadMonthsIntoMonthSelect(selectedYear);

    selectedMonth = monthSelect.value;
    loadDaysIntoDaysSelect(selectedYear, selectedMonth);

    selectedDay = daySelect.value;
    displayRecordsIntoTable(selectedYear, selectedMonth, selectedDay);

  } else {
    // database empty
    console.log('Empty Record');
  }
})

// run if there is a change in status
onValue(currentStatusDB, function(snapshot) {
  if (snapshot.exists()) {
    currentStatus = snapshot.val();
    console.log(currentStatus);

    if (currentStatus == 'In') {
      sortTable(3, sort_asc);
    } else if (currentStatus == 'Out') {
      sortTable(4, sort_asc);
    }
  } else {
    // database empty
    console.log('Empty Record');
  }
})

function updateDateAndTime() {
  let currentDateObject = new Date();

  // get current date
  currentDate = currentDateObject.toLocaleDateString();

  // get current time
  currentTime = currentDateObject.toLocaleTimeString();

  currentYear = currentDateObject.getFullYear();
  currentMonth = currentDateObject.getMonth() + 1;
  currentDay = currentDateObject.getDate();

  formattedCurrentDate = `${currentYear}-${currentMonth}-${currentDay}`;
}


// magic code to sort the table
table_headings.forEach((head, i) => {
  head.onclick = () => {
    table_rows.forEach(row => {
      const cells = row.querySelectorAll('td');
      const cell = cells[i];
      if (cell) {
        head.classList.toggle('asc', sort_asc);
        sort_asc = head.classList.contains('asc') ? false : true;

        sortTable(i, sort_asc);
      } else {
        console.warn(`No cell at index ${i} in row:`, row);
      }
    });
  };
});

function sortTable(column, sort_asc) {
  [...table_rows]
      .sort((a, b) => {
        let first_row =
            a.querySelectorAll('td')[column].textContent.toLowerCase();
        let second_row =
            b.querySelectorAll('td')[column].textContent.toLowerCase();

        return sort_asc ? (first_row < second_row ? 1 : -1) :
                          (first_row < second_row ? -1 : 1);
      })
      .map(
          sorted_row =>
              document.querySelector('tbody').appendChild(sorted_row));
}

function loadMonthsIntoMonthSelect(year) {
  monthsOfTheYearWithRecord =
      Object.keys(parkingRecords[yearsWithRecord.indexOf(String(year))][1]);

  // load the months of the current year with record to the months select
  for (let month = 0; month < monthsOfTheYearWithRecord.length; month++) {
    const option = document.createElement('option');
    option.value = monthsOfTheYearWithRecord[month];
    option.text = monthsOfTheYearWithRecord[month];

    if (currentMonth == monthsOfTheYearWithRecord[month]) {
      option.selected = true;
    }

    monthSelect.appendChild(option);
  }
}

function loadDaysIntoDaysSelect(year, month) {
  daysOfTheMonthAndYearWithRecord = Object.keys(Object.entries(
      parkingRecords[yearsWithRecord.indexOf(String(year))]
                    [1])[monthsOfTheYearWithRecord.indexOf(String(month))][1]);

  // load the days of the current month and the current year with records to
  // the days select
  for (let day = 0; day < daysOfTheMonthAndYearWithRecord.length; day++) {
    const option = document.createElement('option');
    option.value = daysOfTheMonthAndYearWithRecord[day];
    option.text = daysOfTheMonthAndYearWithRecord[day];

    if (currentDay == daysOfTheMonthAndYearWithRecord[day]) {
      option.selected = true;
    }

    daySelect.appendChild(option);
  }
}

function displayRecordsIntoTable(year, month, day) {
  parkingRecordsToday = Object.values(Object.entries(
      parkingRecords[yearsWithRecord.indexOf(String(year))]
                    [1])[monthsOfTheYearWithRecord.indexOf(
      String(month))][1])[daysOfTheMonthAndYearWithRecord.indexOf(String(day))];

  console.log(parkingRecordsToday);

  let logTableBody = logTable.querySelector('tbody');

  if (!logTableBody) {
    logTableBody = document.createElement('tbody');
    logTable.appendChild(logTableBody);
  }

  logTableBody.innerHTML = '';

  // show the records onto the table
  let recordCount = 1;
  for (const key in parkingRecordsToday) {
    const newRow = logTableBody.insertRow();

    const recordNumber = newRow.insertCell(0);
    const studentNumber = newRow.insertCell(1);
    const fullName = newRow.insertCell(2);
    const timeIn = newRow.insertCell(3);
    const timeOut = newRow.insertCell(4);

    recordNumber.textContent = recordCount;
    studentNumber.textContent = parkingRecordsToday[key].studentNumber
    fullName.textContent = parkingRecordsToday[key].fullName

    // Format time as plain text for Excel
    const rawTimeIn = parkingRecordsToday[key].timeIn;
    const rawTimeOut = parkingRecordsToday[key].timeOut;

    timeIn.textContent = rawTimeIn;
    timeOut.textContent = rawTimeOut;

    timeIn.dataset.export = `${rawTimeIn}`;    // force text in Excel
    timeOut.dataset.export = `${rawTimeOut}`;  // force text in Excel

    recordNumber.scope = 'col';
    studentNumber.scope = 'col';
    fullName.scope = 'col';
    timeIn.scope = 'col';
    timeOut.scope = 'col';


    recordCount++;
  }

  table_rows = document.querySelectorAll('tbody tr');
}