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

let currentParkingID = '';
let registeredParkingIDs = [];
let registeredIDs = [];
let parkingRecords = [];
let parkedIDs = [];
let availableSlots;

let currentDate = '';
let formattedCurrentDate = '';
let currentYear = '';
let currentMonth = '';
let currentDay = '';
let currentTime = '';
let previousTimeIn = '';
let previousDateIn = '';
let previousTimeOut = '';
let previousDateOut = '';
let studentNumber = 0;
let studentName = '';
let currentDateObject;

updateDateAndTime();

// create references
const currentUIDDB = ref(database, 'currentUID');
const registeredParkingIDsDB = ref(database, 'registeredParkingIDs');
const parkingRecordsTodayDB =
    ref(database, `parkingRecords/${formattedCurrentDate}`);
const parkingSlotsDB = ref(database, 'availableSlots');

const registerButton = document.getElementById('register-button');
const slotsText = document.getElementById('slots');

registerButton.addEventListener('click', function() {
  // show the registration page
  location.href = './registrationPageIndex.html';
})

// runs if there are newly registered parking IDs
onValue(registeredParkingIDsDB, function(snapshot) {
  // check first if database is not empty
  if (snapshot.exists()) {
    // fetch the registered parking IDs
    registeredParkingIDs = Object.entries(snapshot.val())
    registeredIDs = Object.keys(snapshot.val())
    console.log(registeredIDs);

  } else {
    // database empty
    console.log('No Registered Students Yet');
  }
})

// runs if a students goes in or out
onValue(parkingRecordsTodayDB, function(snapshot) {
  // check first if database is not empty
  if (snapshot.exists()) {
    // fetch the parking records
    parkingRecords = Object.entries(snapshot.val())
    parkedIDs = Object.keys(snapshot.val())

  } else {
    // database empty
    console.log('Empty Record');
  }
})

// runs if there is a change in the number of slots
onValue(parkingSlotsDB, function(snapshot) {
  // check first if database is not empty
  if (snapshot.exists()) {
    // fetch the number of available slots
    availableSlots = snapshot.val();

    slotsText.innerHTML = availableSlots;

  } else {
    // database empty
    console.log('Empty Record');
  }
})

// runs if there is a scanned RFID
onValue(currentUIDDB, function(snapshot) {
  // check first if the database is not empty
  if (snapshot.exists()) {
    // fetch the scanned RFID
    currentParkingID = snapshot.val();

    // just return if current parking id is cleared
    if (currentParkingID == '') {
      return;
    }

    console.log(currentParkingID);
    console.log(registeredIDs);

    console.log(registeredIDs.indexOf(currentParkingID));

    // check if the parking ID is registered
    if (registeredIDs.indexOf(currentParkingID) >= 0) {
      console.log('ID is Registered');
      updateDateAndTime();

      // fetch student name and number
      for (let id = 0; id < registeredParkingIDs.length; id++) {
        if (registeredIDs[id] == currentParkingID) {
          studentName = registeredParkingIDs[id][1].fullName;
          studentNumber = registeredParkingIDs[id][1].studentNumber;
        }
      }

      console.log(studentName);
      console.log(studentNumber);
      console.log(parkedIDs);

      // if first time scan, interpret as entrance
      if (parkedIDs.indexOf(currentParkingID) < 0) {
        // check if there are still slots
        if (availableSlots > 0) {
          // send the user information to parking records
          registerDetails(
              `parkingRecords/${formattedCurrentDate}/${currentParkingID}`,
              studentNumber, studentName, get24HourTime(currentDateObject), '',
              currentDate, '');

          registerStatus('In');

          // send the user information to current values
          registerDetails(
              'currentValues', studentNumber, studentName,
              get24HourTime(currentDateObject), '', currentDate, '');

          updateSlotsCount(-1)

        }
        // no slots left
        else {
          registerStatus('No Slots Left')
          // set(ref(database, 'currentStatus'), 'No Slots Left');
        }
      }

      // exit or re-entry/exit
      else {
        // fetch previous time in time out
        for (let id = 0; id < parkedIDs.length; id++) {
          if (parkedIDs[id] == currentParkingID) {
            previousTimeIn = parkingRecords[id][1].timeIn;
            previousDateIn = parkingRecords[id][1].dateIn;
            previousTimeOut = parkingRecords[id][1].timeOut;
            previousDateOut = parkingRecords[id][1].dateOut;
          }
        }

        console.log(previousDateOut);
        console.log(previousTimeIn);
        console.log(formatToISO(previousDateIn, previousTimeIn));
        console.log(formatToISO(previousDateOut, previousTimeOut));
        console.log(
            new Date(formatToISO(previousDateIn, previousTimeIn)) >
            new Date(formatToISO(previousDateOut, previousTimeOut)));

        if (previousTimeOut == '') {
          // record the time out
          // registerTimeOut(
          //   'parkingRecords', get24HourTime(currentDateObject), currentDate);
          registerDetails(
              `parkingRecords/${formattedCurrentDate}/${currentParkingID}`,
              studentNumber, studentName, previousTimeIn,
              get24HourTime(currentDateObject), previousDateIn,
              previousDateOut);

          registerStatus('Out');

          // set(ref(database, 'currentStatus'), 'OUt');

          // send the user information to current values
          // registerDetails(
          //     'currentValues', studentNumber, studentName, previousTimeIn,
          //     get24HourTime(currentDateObject), previousDateIn, currentDate);
          registerDetails(
              'currentValues', studentNumber, studentName, previousTimeIn,
              get24HourTime(currentDateObject), previousDateIn,
              previousDateOut);

          updateSlotsCount(1);
        }

        // re-entry
        else if (
            new Date(formatToISO(previousDateIn, previousTimeIn)) <
            new Date(formatToISO(previousDateOut, previousTimeOut))) {
          if (availableSlots > 0) {
            // record the new time in
            // set(ref(database,
            //         `parkingRecords/${formattedCurrentDate}/${
            //             currentParkingID}/timeIn`),
            //     get24HourTime(currentDateObject));
            // set(ref(database,
            //         `parkingRecords/${formattedCurrentDate}/${
            //             currentParkingID}/dateIn`),
            //   currentDate);

            registerDetails(
                `parkingRecords/${formattedCurrentDate}/${currentParkingID}`,
                studentNumber, studentName, get24HourTime(currentDateObject),
                previousTimeOut, currentDate, previousDateOut);

            registerStatus('In');
            // set(ref(database, 'currentStatus'), 'In');
            console.log('In');

            // send the user information to current values
            registerDetails(
                'currentValues', studentNumber, studentName,
                get24HourTime(currentDateObject), previousTimeOut, currentDate,
                previousDateOut);

            updateSlotsCount(-1);
          }
          // no slots left
          else {
            registerStatus('No Slots Left');
            // set(ref(database, 'currentStatus'), 'No Slots Left');
            console.log('NO Slots Left');
          }
        }

        // re-exit
        else if (
            new Date(formatToISO(previousDateIn, previousTimeIn)) >
            new Date(formatToISO(previousDateOut, previousTimeOut))) {
          // record the time out
          // registerTimeOut(
          //   'parkingRecords', get24HourTime(currentDateObject), currentDate);
          registerDetails(
              `parkingRecords/${formattedCurrentDate}/${currentParkingID}`,
              studentNumber, studentName, previousTimeIn,
              get24HourTime(currentDateObject), previousDateIn, currentDate);

          registerStatus('Out');

          // set(ref(database, 'currentStatus'), 'OUt');

          // send the user information to current values
          // registerDetails(
          //     'currentValues', studentNumber, studentName, previousTimeIn,
          //     get24HourTime(currentDateObject), previousDateIn, currentDate);
          registerDetails(
              'currentValues', studentNumber, studentName, previousTimeIn,
              get24HourTime(currentDateObject), previousDateIn, currentDate);

          updateSlotsCount(1);
        }
      }
    } else {
      // registerStatus('Unregistered Student');
      set(ref(database, 'currentStatus'), 'Unregistered Student');
    }

    // clear current RFID
    set(ref(database, 'currentUID'), '');


  } else {
    // database is empty
    console.log('UID empty');
  }
})

function updateDateAndTime() {
  currentDateObject = new Date();

  // get current date
  currentDate = currentDateObject.toLocaleDateString();

  // get current time
  currentTime = currentDateObject.toLocaleTimeString();

  currentYear = currentDateObject.getFullYear();
  currentMonth = currentDateObject.getMonth();
  currentDay = currentDateObject.getDate();

  formattedCurrentDate = `${currentYear}/${currentMonth + 1}/${currentDay}`;

  // console.log(formattedCurrentDate);
}

function updateSlotsCount(num) {
  set(ref(database, 'availableSlots'), availableSlots + num);
}

function registerStatus(status) {
  set(ref(database, 'currentStatus'), status);
}

function registerDetails(
    directory, number, name, timeIn, timeOut, dateIn, dateOut) {
  set(ref(database, directory), {
    studentNumber: number,
    fullName: name,
    timeIn: timeIn,
    timeOut: timeOut,
    dateIn: dateIn,
    dateOut: dateOut
  });
}

function registerTimeOut(directory, time, date) {
  set(ref(database,
          `${directory}/${formattedCurrentDate}/${currentParkingID}/timeOut`),
      time);
  set(ref(database,
          `${directory}/${formattedCurrentDate}/${currentParkingID}/dateOut`),
      date);
}

function formatToISO(dateStr, timeStr) {
  return new Date(`${dateStr}T${timeStr}`);
}

function get24HourTime(date) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}