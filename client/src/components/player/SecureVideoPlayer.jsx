import React, { useState, useEffect, useRef } from 'react';
import { videoApi } from '../../services/videoApi';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../common/Badge';
import { 
  Video, 
  Lock, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  ExternalLink
} from 'lucide-react';

export const SecureVideoPlayer = ({ lessonId, onComplete }) => {
  const { user } = useAuth();
  const iframeRef = useRef(null);
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const hasTriggeredComplete = useRef(false);

  const [playbackData, setPlaybackData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Dynamically ensure Vimeo Player SDK is loaded in the browser
  useEffect(() => {
    if (typeof window !== 'undefined' && !window.Vimeo) {
      const existingScript = document.querySelector('script[src*="player.vimeo.com/api/player.js"]');
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://player.vimeo.com/api/player.js';
        script.async = true;
        document.body.appendChild(script);
      }
    }
  }, []);

  // Fetch verified playback authorization whenever lessonId changes
  useEffect(() => {
    let isMounted = true;
    hasTriggeredComplete.current = false;
    setCurrentTime(0);
    setDuration(0);

    const fetchPlayback = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await videoApi.getPlaybackAuthorization(lessonId);
        if (isMounted) {
          if (data.success && data.playback) {
            setPlaybackData(data.playback);
          } else {
            setError('Unable to authorize video playback.');
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.error?.message || 
            'Access denied. You must be enrolled in this course to watch.'
          );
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

  // Attach Vimeo Player SDK & PostMessage event listeners for progress tracking
  useEffect(() => {
    if (!playbackData?.embedUrl || !iframeRef.current) return;

    let playerInstance = null;
    let isDisposed = false;

    // Handler when student watches >= 90% or ends video
    const handleProgressMilestone = (percent) => {
      if (percent >= 0.9 && !hasTriggeredComplete.current) {
        hasTriggeredComplete.current = true;
        onComplete?.();
      }
    };

    const initVimeoSDK = () => {
      if (isDisposed || !iframeRef.current) return;
      if (window.Vimeo && window.Vimeo.Player) {
        try {
          playerInstance = new window.Vimeo.Player(iframeRef.current);
          playerRef.current = playerInstance;

          playerInstance.on('timeupdate', (data) => {
            if (isDisposed) return;
            if (data?.seconds !== undefined) setCurrentTime(data.seconds);
            if (data?.duration !== undefined) setDuration(data.duration);
            if (data?.percent !== undefined) {
              handleProgressMilestone(data.percent);
            }
          });

          playerInstance.on('ended', () => {
            if (isDisposed) return;
            if (!hasTriggeredComplete.current) {
              hasTriggeredComplete.current = true;
              onComplete?.();
            }
          });
        } catch (sdkErr) {
          console.warn('Vimeo Player SDK initialization failed, utilizing postMessage fallback:', sdkErr);
        }
      }
    };

    // Attempt SDK init or poll briefly for script availability
    if (window.Vimeo && window.Vimeo.Player) {
      initVimeoSDK();
    } else {
      const pollTimer = setInterval(() => {
        if (window.Vimeo && window.Vimeo.Player) {
          clearInterval(pollTimer);
          initVimeoSDK();
        }
      }, 250);

      const maxTimeout = setTimeout(() => clearInterval(pollTimer), 5000);

      var cleanupPoll = () => {
        clearInterval(pollTimer);
        clearTimeout(maxTimeout);
      };
    }

    // Secondary Fallback: Direct window postMessage listener for Vimeo iframe events
    const handleWindowMessage = (event) => {
      if (isDisposed) return;
      try {
        let payload = event.data;
        if (typeof payload === 'string') {
          try {
            payload = JSON.parse(payload);
          } catch {
            return;
          }
        }

        if (payload?.event === 'timeupdate') {
          const seconds = payload.data?.seconds || 0;
          const dur = payload.data?.duration || 0;
          const percent = payload.data?.percent || (dur > 0 ? seconds / dur : 0);

          setCurrentTime(seconds);
          if (dur > 0) setDuration(dur);
          handleProgressMilestone(percent);
        } else if (payload?.event === 'ended') {
          if (!hasTriggeredComplete.current) {
            hasTriggeredComplete.current = true;
            onComplete?.();
          }
        }
      } catch (err) {
        // Ignore non-Vimeo iframe postMessages
      }
    };

    window.addEventListener('message', handleWindowMessage);

    return () => {
      isDisposed = true;
      cleanupPoll?.();
      window.removeEventListener('message', handleWindowMessage);
      try {
        playerInstance?.destroy?.();
      } catch (err) {
        // Ignore destroy cleanup errors
      }
      playerRef.current = null;
    };
  }, [playbackData?.embedUrl, onComplete]);

  // Loading State
  if (loading) {
    return (
      <div className="aspect-video w-full rounded-2xl bg-growNavy-950 border border-slate-800 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-growBlue-400" />
        <span className="text-xs text-slate-400 font-medium">Authorizing lesson video stream...</span>
      </div>
    );
  }

  // Access Denied / Error State (Unauthorized student)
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

  // Missing or unassigned video reference
  if (!playbackData?.hasVideo || !playbackData?.embedUrl) {
    return (
      <div className="aspect-video w-full rounded-2xl bg-growNavy-950 border border-slate-800 flex flex-col items-center justify-center p-6 text-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-growNavy-900 border border-slate-800 flex items-center justify-center text-slate-400">
          <Video className="w-6 h-6" />
        </div>
        <h4 className="font-bold text-white text-sm">No Video Attached</h4>
        <p className="text-xs text-slate-400 max-w-sm">
          The instructor has not attached a Vimeo video stream to this lesson yet.
        </p>
      </div>
    );
  }

  // Authorized Ready State: Embedded Vimeo Player
  return (
    <div 
      ref={containerRef}
      className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-2xl select-none group"
    >
      {/* Vimeo Player Iframe */}
      <iframe
        ref={iframeRef}
        src={playbackData.embedUrl}
        title={playbackData.title || "Growfinty Course Lesson"}
        className="w-full h-full border-0 absolute inset-0"
        allow="autoplay; fullscreen; picture-in-picture"
        allowFullScreen
      />

      {/* Security Watermark (subtly deters screen recording) */}
      <div className="absolute top-3 right-3 pointer-events-none select-none opacity-20 text-[10px] font-mono text-white tracking-widest uppercase z-10">
        {user?.email || 'Growfinty Student'} • {user?.id?.slice(0, 8) || 'student'}
      </div>

      {/* Vimeo Provider & Preview Badges */}
      <div className="absolute top-3 left-3 pointer-events-none flex items-center gap-2 z-10">
        <Badge variant="primary" size="xs">
          <Video className="w-3 h-3 text-growBlue-400" />
          <span>Vimeo Stream</span>
        </Badge>
        {playbackData?.isPreview && (
          <Badge variant="warning" size="xs">
            Free Preview
          </Badge>
        )}
      </div>
    </div>
  );
};
