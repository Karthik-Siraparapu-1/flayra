import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import api from '../../config/api';

const BlindDateMatchScreen = ({ navigation }) => {
    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [partnerCode, setPartnerCode] = useState('');

    useEffect(() => {
        fetchMatchStatus();
    }, []);

    const fetchMatchStatus = async () => {
        try {
            const res = await api.get('/blind-date/status');
            if (res.data.status === 'Matched') {
                setMatch(res.data.match);
            } else if (res.data.status === 'NotEnrolled') {
                navigation.replace('BlindDateOnboarding');
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const confirmDate = async () => {
        try {
            await api.post('/blind-date/confirm', {});
            Alert.alert('Confirmed', 'Date has been fixed! Meet your match at the location.');
            fetchMatchStatus();
        } catch (error) {
            Alert.alert('Error', 'Failed to confirm.');
        }
    };

    const requestChange = async () => {
        Alert.prompt(
            'Request Change',
            'Reason for change (e.g., location too far, busy at this time):',
            async (reason) => {
                try {
                    await api.post('/blind-date/request-change', { reason });
                    Alert.alert('Requested', 'Your request has been sent to your partner.');
                    fetchMatchStatus();
                } catch (error) {
                    Alert.alert('Error', 'Failed to request change.');
                }
            }
        );
    };

    const verifyPartner = async () => {
        if (!partnerCode) return;
        try {
            const res = await api.post('/blind-date/verify', { code: partnerCode });
            Alert.alert('Success', res.data.message);
            fetchMatchStatus();
        } catch (error) {
            Alert.alert('Invalid Code', 'Please check the code with your partner.');
        }
    };

    const reportUser = async () => {
        Alert.prompt(
            'Report User',
            'Please provide a valid reason for reporting (Safety/Misconduct):',
            async (reason) => {
                try {
                    await api.post('/blind-date/report', { reason });
                    Alert.alert('User Reported', 'This user has been banned from the feature.');
                    navigation.navigate('Discover');
                } catch (error) {
                    Alert.alert('Error', 'Failed to report.');
                }
            }
        );
    };

    if (loading) return <View style={styles.container}><Text style={styles.loadingText}>Loading...</Text></View>;

    if (!match) return (
        <LinearGradient colors={['#0D0B14', '#1E1138', '#0D0B14']} style={styles.container}>
            <StatusBar style="light" />
            <View style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: 'rgba(139,92,246,0.18)', borderWidth: 1.5, borderColor: 'rgba(139,92,246,0.45)', alignItems: 'center', justifyContent: 'center', marginBottom: 22 }}>
                <Ionicons name="heart" size={42} color="#F43F5E" />
            </View>
            <ActivityIndicator size="small" color="#A78BFA" style={{ marginBottom: 14 }} />
            <Text style={styles.searchingText}>Finding your Veil Date...</Text>
            <Text style={{ color: 'rgba(221,214,254,0.72)', fontSize: 13, textAlign: 'center', maxWidth: 260, marginTop: 6, marginBottom: 28 }}>
                Matching aura chemistry and schedule overlap across verified campus profiles.
            </Text>
            <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={{ paddingHorizontal: 24, paddingVertical: 11, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)', backgroundColor: 'rgba(255,255,255,0.08)' }}
            >
                <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>Go Back</Text>
            </TouchableOpacity>
        </LinearGradient>
    );

    return (
        <LinearGradient colors={['#1a0b2e', '#4a148c']} style={styles.container}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.header}>
                    <Text style={styles.title}>Match Found! 🔥</Text>
                    <Text style={styles.subtitle}>Your Blind Date is waiting...</Text>
                </View>

                <View style={styles.matchCard}>
                    <View style={styles.avatarPlaceholder}>
                        <Ionicons name="person-circle-outline" size={100} color="#ff2d55" />
                        <Text style={styles.anonymousText}>Anonymous {match.partner?.gender}</Text>
                        <Text style={styles.uniText}>{match.partner?.university}</Text>
                    </View>

                    <View style={styles.infoSection}>
                        <Text style={styles.infoLabel}>Meeting Point:</Text>
                        <Text style={styles.infoValue}>{match.location?.name}</Text>
                        <Text style={styles.infoSubValue}>{match.location?.address}</Text>

                        <Text style={styles.infoLabel}>Date & Time:</Text>
                        <Text style={styles.infoValue}>{new Date(match.scheduledAt).toLocaleString()}</Text>
                        
                        {match.status === 'ChangeRequested' && (
                            <View style={styles.requestAlert}>
                                <Text style={styles.requestText}>Partner requested a change: {match.changeReason}</Text>
                            </View>
                        )}
                    </View>

                    {match.status === 'Pending' || match.status === 'ChangeRequested' ? (
                        <View style={styles.actions}>
                            <TouchableOpacity style={styles.confirmBtn} onPress={confirmDate}>
                                <Text style={styles.btnText}>Fixed Blind Date</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.changeBtn} onPress={requestChange}>
                                <Text style={styles.btnText}>Request Change</Text>
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <View style={styles.verificationSection}>
                            <Text style={styles.vTitle}>Meet & Verify</Text>
                            <Text style={styles.vText}>Give this code to your partner:</Text>
                            <View style={styles.myCodeContainer}>
                                <Text style={styles.myCode}>{match.myCode}</Text>
                            </View>

                            <Text style={styles.vText}>Enter partner&apos;s code:</Text>
                            <TextInput
                                style={styles.vInput}
                                placeholder="Enter Code"
                                placeholderTextColor="#999"
                                onChangeText={setPartnerCode}
                                value={partnerCode}
                                autoCapitalize="characters"
                            />
                            <TouchableOpacity style={styles.verifyBtn} onPress={verifyPartner}>
                                <Text style={styles.btnText}>Verify Partner</Text>
                            </TouchableOpacity>
                        </View>
                    )}

                    <TouchableOpacity style={styles.reportBtn} onPress={reportUser}>
                        <Text style={styles.reportBtnText}>Report & Cancel</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    loadingText: { color: 'white', textAlign: 'center', marginTop: 100 },
    scrollContent: { paddingBottom: 40 },
    header: { alignItems: 'center', paddingTop: 60, marginBottom: 20 },
    title: { color: '#ff2d55', fontSize: 32, fontWeight: 'bold' },
    subtitle: { color: '#eee', fontSize: 16 },
    matchCard: {
        backgroundColor: 'rgba(255,255,255,0.05)',
        marginHorizontal: 20,
        borderRadius: 25,
        padding: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)'
    },
    avatarPlaceholder: { alignItems: 'center', marginBottom: 20 },
    anonymousText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
    uniText: { color: '#999', fontSize: 14 },
    infoSection: { marginBottom: 20 },
    infoLabel: { color: '#ff2d55', fontSize: 14, fontWeight: 'bold', marginTop: 10 },
    infoValue: { color: 'white', fontSize: 18, fontWeight: '600' },
    infoSubValue: { color: '#bbb', fontSize: 12 },
    requestAlert: { backgroundColor: 'rgba(255,165,0,0.2)', padding: 10, borderRadius: 10, marginTop: 10 },
    requestText: { color: 'orange', fontSize: 12 },
    actions: { gap: 15 },
    confirmBtn: { backgroundColor: '#ff2d55', padding: 15, borderRadius: 12, alignItems: 'center' },
    changeBtn: { backgroundColor: 'rgba(255,255,255,0.1)', padding: 15, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#ff2d55' },
    btnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
    verificationSection: { marginTop: 20, borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.1)', paddingTop: 20 },
    vTitle: { color: '#ff2d55', fontSize: 20, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
    vText: { color: '#eee', fontSize: 14, marginBottom: 10, textAlign: 'center' },
    myCodeContainer: { backgroundColor: '#ff2d55', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 20 },
    myCode: { color: 'white', fontSize: 24, fontWeight: 'bold', letterSpacing: 5 },
    vInput: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 10, padding: 15, color: 'white', textAlign: 'center', fontSize: 20, marginBottom: 15 },
    verifyBtn: { backgroundColor: '#4caf50', padding: 15, borderRadius: 12, alignItems: 'center' },
    reportBtn: { marginTop: 30, alignItems: 'center' },
    reportBtnText: { color: '#ff2d55', fontSize: 14, textDecorationLine: 'underline' },
    searchingText: { color: 'white', fontSize: 20, textAlign: 'center', marginTop: 200 },
    backButton: { alignSelf: 'center', marginTop: 20 },
    backButtonText: { color: '#ff2d55' }
});

export default BlindDateMatchScreen;
