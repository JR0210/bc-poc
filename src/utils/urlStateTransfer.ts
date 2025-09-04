import { useEffect, useState } from "react";

/**
 * Encode just the hash parameters for sharing between tabs
 * Much more efficient than encoding the full URL
 */
export function encodeReturnToUrl(url: string): string {
  console.log("Encoding URL:", url);
  
  try {
    const urlObj = new URL(url, window.location.origin);
    // Extract just the hash (without the #)
    const hash = urlObj.hash.startsWith('#') ? urlObj.hash.slice(1) : urlObj.hash;
    
    // If there are hash params, encode them along with the base path
    if (hash) {
      const baseUrl = urlObj.pathname + urlObj.search;
      const encoded = encodeURIComponent(`${baseUrl}#${hash}`);
      console.log("Encoded result (with hash):", encoded);
      return encoded;
    } else {
      // No hash params, just encode the base URL
      const baseUrl = urlObj.pathname + urlObj.search;
      const encoded = encodeURIComponent(baseUrl);
      console.log("Encoded result (no hash):", encoded);
      return encoded;
    }
  } catch (e) {
    // Fallback to simple encoding
    console.warn("URL parsing failed, using simple encoding:", e);
    const encoded = encodeURIComponent(url);
    console.log("Encoded result (fallback):", encoded);
    return encoded;
  }
}

/**
 * Decode the returnTo URL from URL parameter (standard version)
 */
export function decodeReturnToUrl(encoded: string): string | null {
  try {
    console.log("Decoding:", encoded);
    const decoded = decodeURIComponent(encoded);
    console.log("Decoded result:", decoded);
    return decoded;
  } catch (e) {
    console.warn("Failed to decode returnTo URL:", e);
    return null;
  }
}

/**
 * Ultra-compact encoding for just hash parameters
 * Format: path|param1=val1&param2=val2
 */
export function encodeReturnToUrlCompact(url: string): string {
  console.log("Compact encoding URL:", url);
  
  try {
    const urlObj = new URL(url, window.location.origin);
    const basePath = urlObj.pathname + urlObj.search;
    const hash = urlObj.hash.startsWith('#') ? urlObj.hash.slice(1) : urlObj.hash;
    
    if (hash) {
      // Use pipe separator to distinguish base path from hash
      const compact = `${basePath}|${hash}`;
      const encoded = encodeURIComponent(compact);
      console.log("Compact encoded result:", encoded);
      return encoded;
    } else {
      const encoded = encodeURIComponent(basePath);
      console.log("Compact encoded result (no hash):", encoded);
      return encoded;
    }
  } catch (e) {
    console.warn("Compact encoding failed:", e);
    return encodeURIComponent(url);
  }
}

/**
 * Decode compact format
 */
export function decodeReturnToUrlCompact(encoded: string): string | null {
  try {
    console.log("Compact decoding:", encoded);
    const decoded = decodeURIComponent(encoded);
    
    // Check if it has our pipe separator
    if (decoded.includes('|')) {
      const [basePath, hash] = decoded.split('|');
      const result = `${basePath}#${hash}`;
      console.log("Compact decoded result:", result);
      return result;
    } else {
      console.log("Compact decoded result (no hash):", decoded);
      return decoded;
    }
  } catch (e) {
    console.warn("Failed to decode compact URL:", e);
    return null;
  }
}

/**
 * Hook to extract returnTo from URL and seed browser history
 */
export function useUrlBasedHistorySeeding() {
  const [returnTo, setReturnTo] = useState<string | null>(null);

  useEffect(() => {
    const url = new URL(window.location.href);
    const encodedReturnTo = url.searchParams.get('returnTo');
    
    console.log("DetailPage - current URL:", window.location.href);
    console.log("DetailPage - extracted encodedReturnTo:", encodedReturnTo);
    
    if (encodedReturnTo) {
      const decodedReturnTo = decodeReturnToUrl(encodedReturnTo);
      console.log("DetailPage - decoded returnTo:", decodedReturnTo);
      setReturnTo(decodedReturnTo);
      
      if (decodedReturnTo) {
        // Clean up the URL by removing the returnTo parameter
        url.searchParams.delete('returnTo');
        const cleanUrl = url.pathname + url.search + url.hash;
        
        // Seed history
        history.replaceState(null, "", decodedReturnTo); // Put the list behind this page
        history.pushState(null, "", cleanUrl); // Restore current detail as top (clean)
        
        console.log("URL-based history seeding complete:", { 
          returnTo: decodedReturnTo, 
          cleanUrl 
        });
      }
    }
  }, []);

  return { returnTo };
}
