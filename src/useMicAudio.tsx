import React, { useEffect } from "react";
import { getMicAudio } from "./getMicAudio";

export const useMicAudio = (activate: boolean) => {
  const [state, setState] = React.useState({
    analyserNode: undefined as undefined | AnalyserNode,
  });
  useEffect(() => {
    let mounted = true;
    if (activate && !state.analyserNode) {
      getMicAudio()
        .then(({ analyserNode }) => {
          if (mounted) {
            setState((s) => ({ ...s, analyserNode }));
          }
        })
        .catch((err) => {
          console.warn("useMicAudio: failed to get microphone audio", err);
        });
    }
    return () => {
      mounted = false;
    };
  }, [activate, state.analyserNode]);
  return state.analyserNode;
};


