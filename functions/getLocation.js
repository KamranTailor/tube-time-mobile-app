// tempLocation.js

export function getUserHomeLocation() {
  // Return fixed coords as an object, NOT a string
  return {
    latitude: 51.638797106912584,
    longitude: -0.07444399207503241
  };
}

export function setUserHomeLocation(coords) {
  // Temporary stub, do nothing for now
  console.log('setUserHomeLocation called with', coords);
}

export function getUserWorkLocation() {
  return {
    latitude: null,
    longitude: null
  };
}

export function setUserWorkLocation(coords) {
  // Temporary stub, do nothing for now
  console.log('setUserWorkLocation called with', coords);
}
