import { createContext, useContext, useRef, useState } from "react";

const PlayerContext = createContext();

const isPlayableAudioUrl = (url) => {
  if (!url || typeof url !== "string") return false;

  const lower = url.toLowerCase();

  return (
    lower.includes("/uploads/tracks/") ||
    lower.includes("soundhelix.com/examples/mp3")
  );
};

export function PlayerProvider({ children }) {
  const audioRef = useRef(null);

  const [queue, setQueue] = useState([]);
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);

  const waitForCanPlay = (audio) => {
    return new Promise((resolve, reject) => {
      if (!audio) return reject(new Error("audio element not found"));

      if (audio.readyState >= 3) {
        resolve();
        return;
      }

      const onCanPlay = () => {
        cleanup();
        resolve();
      };

      const onError = () => {
        cleanup();
        reject(new Error("Audio failed to load"));
      };

      const cleanup = () => {
        audio.removeEventListener("canplay", onCanPlay);
        audio.removeEventListener("error", onError);
      };

      audio.addEventListener("canplay", onCanPlay, { once: true });
      audio.addEventListener("error", onError, { once: true });

      setTimeout(() => {
        cleanup();
        reject(new Error("Audio timeout"));
      }, 4000);
    });
  };

  const prepareTrack = async (track, customQueue = null) => {
    if (!audioRef.current || !track?.audioUrl) return false;
    if (!isPlayableAudioUrl(track.audioUrl)) {
      console.warn("Blocked unsupported audio source:", track.audioUrl);
      return false;
    }

    try {
      const audio = audioRef.current;

      if (customQueue) setQueue(customQueue);
      setCurrentTrack(track);

      audio.pause();
      audio.src = track.audioUrl;
      audio.load();
      audio.currentTime = 0;
      audio.volume = volume;

      await waitForCanPlay(audio);

      return true;
    } catch (err) {
      console.error("prepareTrack error:", err);
      return false;
    }
  };

  const playTrack = async (track, customQueue = null) => {
    if (!audioRef.current || !track?.audioUrl) return false;

    try {
      const ok = await prepareTrack(track, customQueue);
      if (!ok) return false;

      const audio = audioRef.current;
      await audio.play();

      setIsPlaying(true);
      return true;
    } catch (err) {
      console.error("playTrack error:", err);
      setIsPlaying(false);
      return false;
    }
  };

  const setTrackWithoutPlaying = async (track, customQueue = null) => {
    return await prepareTrack(track, customQueue);
  };

  const togglePlay = async () => {
    if (!audioRef.current || !currentTrack?.audioUrl) return false;

    try {
      const audio = audioRef.current;

      if (audio.paused) {
        await audio.play();
        setIsPlaying(true);
        return true;
      } else {
        audio.pause();
        setIsPlaying(false);
        return false;
      }
    } catch (err) {
      console.error("togglePlay error:", err);
      setIsPlaying(false);
      return false;
    }
  };

  const pauseTrack = () => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    setIsPlaying(false);
  };

  const stopTrack = () => {
    if (!audioRef.current) return;
    audioRef.current.pause();
    audioRef.current.currentTime = 0;
    setIsPlaying(false);
    setProgress(0);
  };

  const playNext = async () => {
    if (!currentTrack || queue.length === 0) return false;

    const index = queue.findIndex((t) => t._id === currentTrack._id);
    const nextIndex = index + 1 < queue.length ? index + 1 : 0;
    return await playTrack(queue[nextIndex], queue);
  };

  const playPrev = async () => {
    if (!currentTrack || queue.length === 0) return false;

    const index = queue.findIndex((t) => t._id === currentTrack._id);
    const prevIndex = index - 1 >= 0 ? index - 1 : queue.length - 1;
    return await playTrack(queue[prevIndex], queue);
  };

  const seekTo = (value) => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = Number(value);
    setProgress(Number(value));
  };

  const handleLoadedMetadata = () => {
    if (!audioRef.current) return;
    setDuration(audioRef.current.duration || 0);
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    setProgress(audioRef.current.currentTime || 0);
  };

  const handleEnded = () => {
    setIsPlaying(false);
  };

  const handleAudioError = (e) => {
    console.error("Audio error:", e);
    setIsPlaying(false);
  };

  const updateVolume = (value) => {
    const vol = Number(value);
    setVolume(vol);

    if (audioRef.current) {
      audioRef.current.volume = vol;
    }
  };

  return (
    <PlayerContext.Provider
      value={{
        audioRef,
        queue,
        setQueue,
        currentTrack,
        setCurrentTrack,
        isPlaying,
        setIsPlaying,
        volume,
        progress,
        duration,
        playTrack,
        setTrackWithoutPlaying,
        togglePlay,
        pauseTrack,
        stopTrack,
        playNext,
        playPrev,
        seekTo,
        handleLoadedMetadata,
        handleTimeUpdate,
        handleEnded,
        handleAudioError,
        updateVolume,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
}

export const usePlayer = () => useContext(PlayerContext);