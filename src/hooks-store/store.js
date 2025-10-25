import { useState, useEffect } from "react";

// Global variables shared across all components using this custom store.
let globalState = {}; // holds the shared state accessible by any component
let listeners = []; // keeps track of all components that need to be re-rendered when the state changes
let actions = {};

// Custom hook for managing and subscribing to the global store
const useStore = () => {
  // Create a state setter that can trigger a re-render when globalState changes.
  // We only care about the setter function here, not the current state value.
  const setState = useState(globalState)[1];

  // useEffect ensures that whenever a component uses this hook,
  // it "subscribes" to state changes, and unsubscribes when unmounted.
  useEffect(() => {
    // Add this component’s setState function to the listeners array,
    // so we can notify it when globalState updates.
    listeners.push(setState);

    // Cleanup function runs when the component unmounts:
    // remove this component’s listener from the array to avoid memory leaks.
    return () => {
      listeners = listeners.filter((li) => li !== setState);
    };
  }, [setState]);
};
