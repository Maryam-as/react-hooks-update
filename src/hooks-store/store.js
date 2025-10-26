import { useState, useEffect } from "react";

// Global variables shared across all components using this custom store.
let globalState = {}; // holds the shared state accessible by any component
let listeners = []; // keeps track of all components that need to be re-rendered when the state changes
let actions = {}; // holds functions that update globalState based on an action identifier

// Custom hook for managing and subscribing to the global store
export const useStore = (shouldListen = true) => {
  // Create a state setter that can trigger a re-render when globalState changes.
  // We only care about the setter function here, not the current state value.
  const setState = useState(globalState)[1];

  // Dispatch function to update global state
  const dispatch = (actionIdentifier, payload) => {
    // Call the corresponding action function with the current globalState and payload
    // The action function returns a partial state update
    const newState = actions[actionIdentifier](globalState, payload);

    // Merge the new state into the existing global state
    globalState = { ...globalState, ...newState };

    // Notify all subscribed components by calling their setState functions
    // This triggers a re-render so components see the updated state
    for (const listener of listeners) {
      listener(globalState);
    }
  };

  // useEffect ensures that whenever a component uses this hook,
  // it "subscribes" to state changes (if shouldListen is true),
  // and unsubscribes when unmounted.
  useEffect(() => {
    // Only subscribe this component if it needs to listen to state changes
    if (shouldListen) {
      // Add this component’s setState function to the listeners array,
      // so we can notify it when globalState updates.
      listeners.push(setState);
    }

    // Cleanup function runs when the component unmounts:
    // remove this component’s listener from the array (only if it was subscribed)
    return () => {
      if (shouldListen) {
        listeners = listeners.filter((li) => li !== setState);
      }
    };
  }, [setState, shouldListen]);

  // Return the current global state and the dispatch function
  return [globalState, dispatch];
};

/**
 * Initializes the store with user-defined actions and optional initial state
 *
 * userActions - an object mapping action identifiers to functions
 *               that take the current state and return a partial state update
 * initialState - optional initial state to populate the global state
 */
export const initStore = (userActions, initialState) => {
  // If an initial state is provided, merge it into the globalState
  if (initialState) {
    globalState = { ...globalState, ...initialState };
  }

  // Merge user-defined actions into the actions object
  // This allows dispatching them later via the useStore hook
  actions = { ...actions, ...userActions };
};
