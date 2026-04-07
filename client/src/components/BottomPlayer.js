import { usePlayer } from "../context/PlayerContext";

function formatTime(sec) {
  if (!sec || Number.isNaN(sec)) return "0:00";
  const minutes = Math.floor(sec / 60);
  const seconds = Math.floor(sec % 60);
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export default function BottomPlayer() {
  const {
    audioRef,
    currentTrack,
    isPlaying,
    volume,
    progress,
    duration,
    togglePlay,
    stopTrack,
    playNext,
    playPrev,
    seekTo,
    handleLoadedMetadata,
    handleTimeUpdate,
    handleEnded,
    handleAudioError,
    updateVolume,
  } = usePlayer();

  return (
    <div className="bottom-player">
      <audio
        ref={audioRef}
        preload="auto"
        playsInline
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onError={handleAudioError}
      />

      <div className="player-track">
        {currentTrack?.cover ? (
          <img
            src={currentTrack.cover}
            alt={currentTrack.title}
            className="player-cover"
          />
        ) : (
          <div className="player-cover placeholder">♪</div>
        )}

        <div>
          <div className="player-title">
            {currentTrack?.title || "Ничего не играет"}
          </div>
          <div className="player-meta">
            {currentTrack?.artist || "Выбери трек"}
            {currentTrack?.album ? ` • ${currentTrack.album}` : ""}
            {currentTrack?.year ? ` • ${currentTrack.year}` : ""}
          </div>
        </div>
      </div>

      <div className="player-controls">
        <button onClick={playPrev}>⏮</button>
        <button onClick={togglePlay} disabled={!currentTrack}>
          {isPlaying ? "⏸" : "▶"}
        </button>
        <button onClick={stopTrack}>⏹</button>
        <button onClick={playNext}>⏭</button>
      </div>

      <div className="player-progress">
        <span>{formatTime(progress)}</span>
        <input
          type="range"
          min="0"
          max={duration || 0}
          value={progress}
          onChange={(e) => seekTo(Number(e.target.value))}
        />
        <span>{formatTime(duration)}</span>
      </div>

      <div className="player-volume">
        <span>🔊</span>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => updateVolume(e.target.value)}
        />
      </div>
    </div>
  );
}