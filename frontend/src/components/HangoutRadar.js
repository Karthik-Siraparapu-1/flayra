import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import socketService from '../services/socketService';
import { COLORS, TYPOGRAPHY } from '../theme/designSystem';
import { Ionicons } from '@expo/vector-icons';
import api from '../config/api';

export default function HangoutRadar({ navigation }) {
  const [activePing, setActivePing] = useState(null);
  const [slideAnim] = useState(new Animated.Value(-100)); // Start off-screen

  useEffect(() => {
    const handleNewPing = (data) => {
      setActivePing(data);
      Animated.spring(slideAnim, {
        toValue: 20,
        useNativeDriver: true,
        friction: 5,
      }).start();
    };

    let boundSocket = null;
    const unsubscribe = socketService.onReady((sock) => {
      boundSocket = sock;
      sock.on('new_hangout_ping', handleNewPing);
    });

    return () => {
      unsubscribe();
      boundSocket?.off('new_hangout_ping', handleNewPing);
    };
  }, [slideAnim]);

  const dismissPing = () => {
    Animated.timing(slideAnim, {
      toValue: -150,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setActivePing(null));
  };

  const handleRespond = async (response) => {
    if (!activePing) return;
    
    try {
      await api.post('/hangout/respond', {
        pingId: activePing.pingId,
        response: response // 'yes' or 'no'
      });
      dismissPing();
    } catch (err) {
      console.error('Error responding to ping', err);
    }
  };

  if (!activePing) return null;

  return (
    <Animated.View style={[styles.container, { transform: [{ translateY: slideAnim }] }]}>
      <View style={styles.header}>
        <Ionicons name="location" size={20} color={COLORS.primary} />
        <Text style={styles.title}>Hangout Radar</Text>
        <TouchableOpacity onPress={dismissPing} style={styles.closeBtn}>
          <Ionicons name="close" size={20} color={COLORS.gray} />
        </TouchableOpacity>
      </View>
      
      <Text style={styles.message}>
        <Text style={{ fontWeight: 'bold' }}>{activePing.creator.firstName}</Text> is nearby and going to a <Text style={{ fontWeight: 'bold', color: COLORS.primary }}>{activePing.activityType}</Text>!
      </Text>
      
      <View style={styles.actionRow}>
        <TouchableOpacity style={[styles.btn, styles.btnNo]} onPress={() => handleRespond('no')}>
          <Text style={styles.btnNoText}>Pass</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.btnYes]} onPress={() => handleRespond('yes')}>
          <Text style={styles.btnYesText}>{"I'm Down!"}</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 20,
    right: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 1000,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    ...TYPOGRAPHY.subtitle,
    fontWeight: 'bold',
    marginLeft: 6,
    flex: 1,
  },
  closeBtn: {
    padding: 4,
  },
  message: {
    ...TYPOGRAPHY.body,
    color: COLORS.text,
    marginBottom: 16,
    lineHeight: 22,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  btn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnNo: {
    backgroundColor: '#f5f5f5',
    marginRight: 8,
  },
  btnYes: {
    backgroundColor: COLORS.primary,
    marginLeft: 8,
  },
  btnNoText: {
    color: COLORS.gray,
    fontWeight: 'bold',
  },
  btnYesText: {
    color: '#fff',
    fontWeight: 'bold',
  }
});
