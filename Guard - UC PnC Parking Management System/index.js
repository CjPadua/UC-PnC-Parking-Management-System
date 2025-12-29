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
const parkingSlotsDB = ref(database, 'availableSlots');
const slotsText = document.getElementById('slots');

let availableSlots;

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

const logInForm = document.getElementById('log-in-form');

logInForm.addEventListener('submit', logIn);

function logIn(e) {
  // remove the default submit function
  e.preventDefault();

  // fetch the user input
  let adminID = getElementValue('admin-id');
  let password = getElementValue('admin-password');

  // validate the credentials
  if ((adminID == '2201234') && (password == '2201234')) {
    // clear the fields
    document.getElementById('admin-id').value = '';
    document.getElementById('admin-password').value = '';

    // show the log page
    location.href = './logPageIndex.html';
  }

  // incorrect credentials
  else {
    alert('Incorrect Credentials');
  }
}

const getElementValue = (id) => {
  return document.getElementById(id).value;
}