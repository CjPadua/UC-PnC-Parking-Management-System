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

// create references
const currentUIDDB = ref(database, 'currentUID');
const registeredParkingIDsDB = ref(database, 'registeredParkingIDs');

let currentParkingID = '';
let registeredParkingIDs = [];

const nameValidationRegex = /^[A-Za-z]+(?:[-' ]?[A-Za-z]+)*$/;

const studentNumberInput = document.getElementById('student-number');
const studentFirstNameInput = document.getElementById('student-first-name');
const studentMiddleInitialInput =
    document.getElementById('student-middle-initial');
const studentLastNameInput = document.getElementById('student-last-name');

// runs if there are newly registered parking IDs
onValue(registeredParkingIDsDB, function(snapshot) {
  // check first if database is not empty
  if (snapshot.exists()) {
    // fetch the registered parking IDs
    registeredParkingIDs = Object.keys(snapshot.val())

  } else {
    // database empty
    console.log('no id yet');
  }
})

// runs if there is a scanned RFID
onValue(currentUIDDB, function(snapshot) {
  // check first if the database is not empty
  if (snapshot.exists()) {
    // fetch the scanned RFID
    currentParkingID = snapshot.val();

    if (currentParkingID == '') {
      return;
    }

    // fetch the user inputs
    let studentNumberValue = studentNumberInput.value
    let studentFirstNameValue = studentFirstNameInput.value
    let studentMiddleInitialValue = studentMiddleInitialInput.value
    let studentLastNameValue = studentLastNameInput.value

    /*
      invalidate:
        empty student number field
        invalid number in student number field
        number zero in student number field
        empty student name field
        numbers in student name field
    */
    // if (!(/^[1-9][0-9]{6}$/.test(studentNumberValue)) ||
    //     !nameValidationRegex.test(studentFirstNameValue.trim()) ||
    //     !nameValidationRegex.test(studentMiddleInitialValue.trim()) ||
    //     !nameValidationRegex.test(studentLastNameValue.trim())) {
    //   // clear current RFID
    //   set(ref(database, 'currentUID'), '');

    //   registerStatus('Registration Failed');

    //   return;
    // }

    if (!(/^[1-9][0-9]{6}$/.test(studentNumberValue))) {
      // clear current RFID
      set(ref(database, 'currentUID'), '');

      console.log('Invalid Student Number');
      registerStatus('Registration Failed');


      return;
    }
    else if (!nameValidationRegex.test(studentFirstNameValue.trim())) {
      // clear current RFID
      set(ref(database, 'currentUID'), '');

      console.log('Invalid First Name');
      registerStatus('Registration Failed');


      return;
    }
    else if (!nameValidationRegex.test(studentMiddleInitialValue.trim())) {
      // clear current RFID
      set(ref(database, 'currentUID'), '');

      console.log('Invalid Middle Name');
      registerStatus('Registration Failed');

      return;
    }
    else if (!nameValidationRegex.test(studentLastNameValue.trim())) {
      // clear current RFID
      set(ref(database, 'currentUID'), '');

      console.log('Invalid Last Name');
      registerStatus('Registration Failed');

      return;
    }

    // register new RFID
    if (registeredParkingIDs.indexOf(currentParkingID) < 0) {
      // concatenate the student name
      let studentFullName = `${String(studentFirstNameValue).trim()} ${
          studentMiddleInitialValue[0]}. ${String(studentLastNameValue).trim()}`

      // send the user information to the database
      set(ref(database, `registeredParkingIDs/${currentParkingID}`),
          {studentNumber: studentNumberValue, fullName: studentFullName});

      // send information to current details
      registerDetails(
          'currentValues', String(studentNumberValue).trim(),
          String(studentFullName).trim(), '', '', '', '');

      // clear input fields
      studentNumberInput.value = ''
      studentFirstNameInput.value = ''
      studentMiddleInitialInput.value = ''
      studentLastNameInput.value = ''

      registerStatus('Registration Success');

      set(ref(database, 'currentUID'), '');

      // go back to homepage
      setTimeout(() => {
        location.href = './index.html';
      }, 2000);

    } else {
      registerStatus('Registration Failed');
    }

    // clear current RFID
    set(ref(database, 'currentUID'), '');

  } else {
    // database is empty
    console.log('UID empty');
  }
})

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