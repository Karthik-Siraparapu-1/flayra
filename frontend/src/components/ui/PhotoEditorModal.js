import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  PanResponder,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../../store/themeStore';

const PREVIEW_SIZE = 280;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3.5;

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

export default function PhotoEditorModal({ visible, uri, onCancel, onSave }) {
  const { colors, isDark } = useAppTheme();
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);

  const offsetRef = useRef({ x: 0, y: 0 });
  const zoomRef = useRef(1);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const pinchStartDistRef = useRef(null);
  const pinchStartZoomRef = useRef(1);
  const stageRef = useRef(null);

  useEffect(() => {
    if (visible) {
      setZoom(1);
      zoomRef.current = 1;
      setOffset({ x: 0, y: 0 });
      offsetRef.current = { x: 0, y: 0 };
    }
  }, [visible, uri]);

  const maxOffsetForZoom = (z) => ((z - 1) * PREVIEW_SIZE) / 2 + 40;

  const updateOffset = (nx, ny, z = zoomRef.current) => {
    const limit = maxOffsetForZoom(z);
    const next = { x: clamp(nx, -limit, limit), y: clamp(ny, -limit, limit) };
    offsetRef.current = next;
    setOffset(next);
  };

  const updateZoom = (nextZoom) => {
    const z = clamp(nextZoom, MIN_ZOOM, MAX_ZOOM);
    zoomRef.current = z;
    setZoom(z);
    updateOffset(offsetRef.current.x, offsetRef.current.y, z);
  };

  // Mouse wheel zoom on Web
  useEffect(() => {
    if (!visible || Platform.OS !== 'web' || typeof window === 'undefined') return;
    const node = stageRef.current;
    if (!node || !node.addEventListener) return;

    const handleWheel = (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.12 : -0.12;
      updateZoom(zoomRef.current + delta);
    };

    node.addEventListener('wheel', handleWheel, { passive: false });
    return () => node.removeEventListener('wheel', handleWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const getTouchDistance = (touches) => {
    if (!touches || touches.length < 2) return null;
    const dx = touches[0].pageX - touches[1].pageX;
    const dy = touches[0].pageY - touches[1].pageY;
    return Math.sqrt(dx * dx + dy * dy);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const touches = evt.nativeEvent.touches;
        if (touches && touches.length >= 2) {
          pinchStartDistRef.current = getTouchDistance(touches);
          pinchStartZoomRef.current = zoomRef.current;
        } else {
          pinchStartDistRef.current = null;
          dragStartRef.current = { x: offsetRef.current.x, y: offsetRef.current.y };
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        const touches = evt.nativeEvent.touches;
        if (touches && touches.length >= 2) {
          const dist = getTouchDistance(touches);
          if (!pinchStartDistRef.current) {
            pinchStartDistRef.current = dist;
            pinchStartZoomRef.current = zoomRef.current;
          } else if (dist) {
            const scaleFactor = dist / pinchStartDistRef.current;
            updateZoom(pinchStartZoomRef.current * scaleFactor);
          }
        } else {
          updateOffset(
            dragStartRef.current.x + gestureState.dx,
            dragStartRef.current.y + gestureState.dy
          );
        }
      },
      onPanResponderRelease: () => {
        pinchStartDistRef.current = null;
      },
      onPanResponderTerminate: () => {
        pinchStartDistRef.current = null;
      },
    })
  ).current;

  const resetPosition = () => {
    zoomRef.current = 1;
    setZoom(1);
    offsetRef.current = { x: 0, y: 0 };
    setOffset({ x: 0, y: 0 });
  };

  const handleApply = async () => {
    if (!uri) return;
    if (Platform.OS !== 'web' || typeof document === 'undefined') {
      onSave(uri, { zoom, offsetX: offset.x, offsetY: offset.y });
      return;
    }

    setSaving(true);
    try {
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = uri;
      });

      const canvas = document.createElement('canvas');
      const outputSize = 512;
      canvas.width = outputSize;
      canvas.height = outputSize;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, outputSize, outputSize);

      const scaleBase = Math.max(outputSize / img.naturalWidth, outputSize / img.naturalHeight);
      const drawW = img.naturalWidth * scaleBase * zoomRef.current;
      const drawH = img.naturalHeight * scaleBase * zoomRef.current;
      const ratio = outputSize / PREVIEW_SIZE;
      const dx = (outputSize - drawW) / 2 + offsetRef.current.x * ratio;
      const dy = (outputSize - drawH) / 2 + offsetRef.current.y * ratio;

      ctx.drawImage(img, dx, dy, drawW, drawH);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
      onSave(dataUrl, { zoom: zoomRef.current, offsetX: offsetRef.current.x, offsetY: offsetRef.current.y });
    } catch {
      onSave(uri, { zoom: zoomRef.current, offsetX: offsetRef.current.x, offsetY: offsetRef.current.y });
    } finally {
      setSaving(false);
    }
  };

  if (!visible || !uri) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            {
              backgroundColor: colors.surface,
              borderColor: colors.goldBorder,
            },
          ]}
        >
          <View style={styles.header}>
            <View>
              <Text style={[styles.title, { color: colors.textPrimary }]}>Crop Profile Photo</Text>
              <Text style={[styles.hint, { color: colors.textMuted }]}>
                {Platform.OS === 'web'
                  ? 'Drag with mouse to move • Scroll wheel to zoom'
                  : 'Drag with finger to move • Pinch with 2 fingers to zoom'}
              </Text>
            </View>
            <TouchableOpacity onPress={onCancel} style={{ padding: 6 }}>
              <Icon name="close" size={22} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <View
            ref={stageRef}
            {...panResponder.panHandlers}
            style={[
              styles.stage,
              {
                backgroundColor: isDark ? '#09090B' : '#18181B',
                cursor: Platform.OS === 'web' ? 'grab' : undefined,
              },
            ]}
          >
            <View style={[styles.cropCircle, { borderColor: colors.gold }]}>
              <Image
                source={{ uri }}
                resizeMode="cover"
                draggable={false}
                style={{
                  width: PREVIEW_SIZE,
                  height: PREVIEW_SIZE,
                  userSelect: 'none',
                  pointerEvents: 'none',
                  transform: [
                    { translateX: offset.x },
                    { translateY: offset.y },
                    { scale: zoom },
                  ],
                }}
              />
            </View>
          </View>

          <View style={styles.footerMeta}>
            <Text style={[styles.zoomReadout, { color: colors.textSecondary }]}>
              {Math.round(zoom * 100)}%
            </Text>
            <TouchableOpacity onPress={resetPosition}>
              <Text style={[styles.resetText, { color: isDark ? colors.goldLight : '#8C6A11' }]}>
                Reset
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity
              onPress={onCancel}
              style={[styles.actionBtn, { borderColor: colors.glassBorder, borderWidth: 1 }]}
            >
              <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleApply}
              disabled={saving}
              style={[styles.actionBtn, { backgroundColor: colors.gold }]}
            >
              <Text style={{ color: '#09090B', fontWeight: '800' }}>
                {saving ? 'Saving...' : 'Use Photo'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
  },
  hint: {
    fontSize: 12,
    marginTop: 4,
  },
  stage: {
    width: '100%',
    height: PREVIEW_SIZE + 36,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  cropCircle: {
    width: PREVIEW_SIZE,
    height: PREVIEW_SIZE,
    borderRadius: PREVIEW_SIZE / 2,
    borderWidth: 2.5,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  zoomReadout: {
    fontSize: 13,
    fontWeight: '700',
  },
  resetText: {
    fontSize: 13,
    fontWeight: '800',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
