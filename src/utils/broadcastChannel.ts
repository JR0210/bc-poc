import { useEffect, useRef, useState } from "react";
import { CHANNEL, MESSAGE_TYPES } from "../constants";

// TypeScript types for BroadcastChannel messages
type RequestReturnToMessage = {
  type: typeof MESSAGE_TYPES.REQUEST_RETURN_TO;
  pid: string;
};

type ReturnToResponseMessage = {
  type: typeof MESSAGE_TYPES.RETURN_TO_RESPONSE;
  pid: string;
  returnTo: string;
};

// Helper function to check message type safely
function isReturnToResponse(message: unknown): message is ReturnToResponseMessage {
  return typeof message === 'object' && message !== null && 
         (message as ReturnToResponseMessage).type === MESSAGE_TYPES.RETURN_TO_RESPONSE;
}

function isRequestReturnTo(message: unknown): message is RequestReturnToMessage {
  return typeof message === 'object' && message !== null && 
         (message as RequestReturnToMessage).type === MESSAGE_TYPES.REQUEST_RETURN_TO;
}

/**
 * Hook for DetailPage to request and receive returnTo URL from parent ListPage
 */
export function useReturnToHandshake(pid: string) {
  const [returnTo, setReturnTo] = useState<string | null>(null);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    if (!pid) return;
    
    const ch = new BroadcastChannel(CHANNEL);
    let done = false;
    
    const timeout = setTimeout(() => {
      if (!done) {
        setReturnTo(null);
        setAnswered(false);
      }
    }, 300);

    const onMsg = (ev: MessageEvent) => {
      if (isReturnToResponse(ev.data) && ev.data.pid === pid) {
        done = true;
        clearTimeout(timeout);
        console.log("DetailPage received returnTo:", { pid, returnTo: ev.data.returnTo });
        setReturnTo(ev.data.returnTo || null);
        setAnswered(true);
        ch.close();
      }
    };

    ch.addEventListener("message", onMsg);
    ch.postMessage({ type: MESSAGE_TYPES.REQUEST_RETURN_TO, pid });

    return () => {
      clearTimeout(timeout);
      ch.removeEventListener("message", onMsg);
      ch.close();
    };
  }, [pid]);

  return { returnTo, answered };
}

/**
 * Hook for ListPage to respond to returnTo requests from DetailPages
 */
export function useReturnToProvider(pid: string, currentLocation: { pathname: string; search: string; hash: string }) {
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const ch = new BroadcastChannel(CHANNEL);
    channelRef.current = ch;
    
    const onMsg = (ev: MessageEvent) => {
      if (isRequestReturnTo(ev.data) && ev.data.pid === pid) {
        // Use window.location to ensure we get the current hash, even if React Router hasn't updated
        const returnTo = window.location.pathname + window.location.search + window.location.hash;
        console.log("ListPage responding to requestReturnTo:", { 
          pid, 
          returnTo, 
          fullWindowLocation: window.location.href 
        });
        ch.postMessage({ type: MESSAGE_TYPES.RETURN_TO_RESPONSE, pid, returnTo });
      }
    };
    
    ch.addEventListener("message", onMsg);
    
    return () => {
      ch.removeEventListener("message", onMsg);
      ch.close();
      channelRef.current = null;
    };
  }, [pid, currentLocation.pathname, currentLocation.search, currentLocation.hash]);
}

/**
 * Hook to seed browser history with returnTo URL and clean up PID from current URL
 */
export function useHistorySeeding(answered: boolean, returnTo: string | null) {
  const seededRef = useRef(false);
  
  useEffect(() => {
    console.log({ answered, returnTo });
    if (seededRef.current || !answered || !returnTo) return;
    
    // Clean up the URL by removing the PID parameter
    const url = new URL(window.location.href);
    url.searchParams.delete('pid');
    const cleanUrl = url.pathname + url.search + url.hash;
    
    history.replaceState(null, "", returnTo); // Put the list behind this page
    history.pushState(null, "", cleanUrl); // Restore current detail as top (without PID)
    seededRef.current = true;
  }, [answered, returnTo]);
}
