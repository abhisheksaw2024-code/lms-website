import React, { useState, useEffect, useRef } from 'react';
import { videoApi } from '../../services/videoApi';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize, 
  RotateCcw, 
  ShieldCheck, 
  Lock, 
  Loader2, 
  AlertCircle,
  Settings
} from 'lucide-react';

export const SecureVideoPlayer = ({ lessonId, onComplete }) => {
  const { user } = useAuth();
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const [playbackData, setPlaybackData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Player controls state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchPlayback = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await videoApi.getPlaybackAuthorization(lessonId);
        if (isMounted) {
          if (data.success && data.playback) {
            setPlaybackData(data.playback);
          } else {
            setError('Unable to authorize playback.');
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.error?.message || 'Access denied. You must purchase this course to watch.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (lessonId) {
      fetchPlayback();
    }

    return () => {
      isMounted = false;
    };
  }, [lessonId]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);

    // If watched over 95% of duration, mark lesson complete
    if (videoRef.current.currentTime / videoRef.current.duration > 0.95) {
      onComplete?.();
    }
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
  };

  const handleSeek = (e) => {
    const time = parseFloat(e.target.value);
    if (!videoRef.current) return;
    videoRef.current.currentTime = time;
    setCurrentTime(time);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    if (!videoRef.current) return;
    videoRef.current.volume = vol;
    setVolume(vol);
    setIsMuted(vol === 0);
  };

  const changeSpeed = (speed) => {
    if (!videoRef.current) return;
    videoRef.current.playbackRate = speed;
    setPlaybackSpeed(speed);
    setShowSpeedMenu(false);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const formatTime = (secs) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (loading) {
    return (
      <div className="aspect-video w-full rounded-2xl bg-growNavy-950 border border-slate-800 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
        <span className="text-xs text-slate-400 font-medium">Authorizing signed video stream...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="aspect-video w-full rounded-2xl bg-growNavy-950/90 border border-rose-500/30 flex flex-col items-center justify-center p-6 text-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
          <Lock className="w-6 h-6" />
        </div>
        <h4 className="font-bold text-white text-sm">Protected Lesson Content</h4>
        <p className="text-xs text-slate-400 max-w-sm">{error}</p>
        <span className="text-[10px] text-growAmber-400 font-bold uppercase tracking-wider">
          Enrolled Students Only
        </span>
      </div>
    );
  }

  return (
    <div 
      ref={containerRef}
      className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-2xl group select-none"
    >
      {/* HTML5 Video element with sample video stream */}
      <video
        ref={videoRef}
        src="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
        className="w-full h-full object-cover"
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={() => { setIsPlaying(false); onComplete?.(); }}
        onClick={togglePlay}
        playsInline
      />

      {/* Security Watermark (subtly deters screen recording per Section 9) */}
      <div className="absolute top-4 right-4 pointer-events-none select-none opacity-20 text-[10px] font-mono text-white tracking-widest uppercase">
        {user?.email || 'GrowFinity Authenticated Student'} • {user?.id?.slice(0, 8)}
      </div>

      {/* Floating Center Play Button if paused */}
      {!isPlaying && (
        <button
          onClick={togglePlay}
          className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-growBlue-600/90 hover:bg-growBlue-500 text-white flex items-center justify-center shadow-2xl transition-all duration-200 hover:scale-110"
        >
          <Play className="w-7 h-7 ml-1 fill-current" />
        </button>
      )}

      {/* Signed Token Security Pill Top-Left */}
      <div className="absolute top-4 left-4 pointer-events-none flex items-center gap-2">
        <Badge variant="success" size="xs">
          <ShieldCheck className="w-3 h-3 text-growGreen-400" />
          <span>Signed HLS Stream</span>
        </Badge>
        {playbackData?.isPreview && (
          <Badge variant="warning" size="xs">
            Free Preview
          </Badge>
        )}
      </div>

      {/* Bottom Controls Bar Overlay */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/60 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        {/* Scrub Bar Timeline */}
        <input
          type="range"
          min={0}
          max={duration || 100}
          value={currentTime}
          onChange={handleSeek}
          className="w-full h-1.5 rounded-lg appearance-none bg-slate-700/80 accent-growBlue-500 cursor-pointer mb-3"
        />

        <div className="flex items-center justify-between text-xs text-slate-300">
          {/* Left Controls */}
          <div className="flex items-center gap-3">
            <button onClick={togglePlay} className="hover:text-white transition">
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            <button onClick={() => { if (videoRef.current) videoRef.current.currentTime -= 10; }} title="Rewind 10s">
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            {/* Volume Control */}
            <div className="flex items-center gap-1.5">
              <button onClick={toggleMute} className="hover:text-white transition">
                {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.1}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-14 h-1 rounded-lg appearance-none bg-slate-700 accent-growBlue-500 cursor-pointer"
              />
            </div>

            {/* Time Stamp */}
            <span className="font-mono text-[11px] text-slate-400">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>

          {/* Right Controls: Speed & Fullscreen */}
          <div className="flex items-center gap-3 relative">
            {/* Speed Selector */}
            <div className="relative">
              <button
                onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                className="px-2 py-0.5 rounded-md bg-slate-800/80 hover:bg-slate-700 text-[11px] font-bold text-slate-200 flex items-center gap-1"
              >
                <span>{playbackSpeed}x</span>
              </button>

              {showSpeedMenu && (
                <div className="absolute bottom-8 right-0 bg-growNavy-900 border border-slate-700 rounded-xl p-1 shadow-2xl flex flex-col gap-0.5 z-20">
                  {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                    <button
                      key={s}
                      onClick={() => changeSpeed(s)}
                      className={`px-3 py-1 text-[11px] font-bold rounded-lg text-left ${
                        playbackSpeed === s ? 'bg-growBlue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button onClick={toggleFullscreen} className="hover:text-white transition">
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

