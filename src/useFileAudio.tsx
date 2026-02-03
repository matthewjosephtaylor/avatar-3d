import React, { useEffect } from "react";
import { createAudioPlayer } from "./createAudioPlayer";

export const useFileAudio = (activate: boolean) => {
  const [state, setState] = React.useState({
    analyserNode: undefined as undefined | AnalyserNode,
    playWavFile: undefined as undefined | ((wavUrl: string) => Promise<void>),
  });
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    if (activate && !state.analyserNode) {
      timeoutId = setTimeout(() => {
        const { analyserNode, playWavFile } = createAudioPlayer();
        setState((s) => ({ ...s, analyserNode, playWavFile }));
      }, 1000);
    }
    return () => {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
    };
  }, [activate, state.analyserNode]);
  return { analyserNode: state.analyserNode, playWavFile: state.playWavFile };
};
