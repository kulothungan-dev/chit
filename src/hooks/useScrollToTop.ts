import { useState, useRef, useCallback } from 'react';
import { NativeSyntheticEvent, NativeScrollEvent } from 'react-native';

/**
 * Custom hook to track scroll position and animate to top.
 * 
 * Usage:
 *   const { ref, visible, handleScroll, scrollToTop } = useScrollToTop();
 * 
 *   <FlatList ref={ref} onScroll={handleScroll} scrollEventThrottle={16} ... />
 *   {visible && <ScrollToTopButton onPress={scrollToTop} />}
 */
export function useScrollToTop(threshold = 300) {
  const [visible, setVisible] = useState(false);
  const visibleRef = useRef(false);
  const ref = useRef<any>(null);

  const handleScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = event.nativeEvent.contentOffset.y;
    const shouldBeVisible = y > threshold;
    if (shouldBeVisible !== visibleRef.current) {
      visibleRef.current = shouldBeVisible;
      setVisible(shouldBeVisible);
    }
  }, [threshold]);

  const scrollToTop = useCallback(() => {
    if (ref.current) {
      // 1. Try getScrollResponder (standard wrapper responder)
      const responder = typeof ref.current.getScrollResponder === 'function' 
        ? ref.current.getScrollResponder() 
        : null;

      // 2. Try scrollToOffset (FlatList/SectionList/VirtualizedList)
      if (typeof ref.current.scrollToOffset === 'function') {
        ref.current.scrollToOffset({ offset: 0, animated: true });
      } 
      // 3. Try responder scrollTo (custom component / wrappers)
      else if (responder && typeof responder.scrollTo === 'function') {
        responder.scrollTo({ x: 0, y: 0, animated: true });
      } 
      // 4. Try direct scrollTo (ScrollView)
      else if (typeof ref.current.scrollTo === 'function') {
        ref.current.scrollTo({ x: 0, y: 0, animated: true });
      }
    }
  }, []);

  return {
    ref,
    visible,
    handleScroll,
    scrollToTop,
  };
}

export default useScrollToTop;
