import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator,
} from 'react-native';

export default function LoginScreen({ navigation }) {
  const [codigo, setCodigo] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleLogin = async () => {
    if (!codigo.trim() || !password.trim()) {
      Alert.alert('Error', 'Ingresa tu código y contraseña');
      return;
    }
    setCargando(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      const estudiante = {
        id: '2024001',
        nombre: 'Carlos Quispe',
        carrera: 'Ingeniería de Sistemas',
        ciclo: '5to ciclo',
      };
      navigation.replace('Home', { estudiante });
    } catch (error) {
      Alert.alert('Error', 'No se pudo conectar.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <View style={styles.logoCircle}>
          <Text style={styles.logoEmoji}>🎓</Text>
        </View>
        <Text style={styles.titulo}>EduPulse GPS</Text>
        <Text style={styles.subtitulo}>Sistema de Asistencia Universitaria</Text>
      </View>
      <View style={styles.formulario}>
        <Text style={styles.label}>Código de Estudiante</Text>
        <TextInput
          style={styles.input}
          placeholder="Ej: 2024001"
          value={codigo}
          onChangeText={setCodigo}
          keyboardType="numeric"
        />
        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={styles.input}
          placeholder="Tu contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={true}
        />
        <TouchableOpacity
          style={[styles.boton, cargando && styles.botonDesactivado]}
          onPress={handleLogin}
          disabled={cargando}
        >
          {cargando
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.botonTexto}>Ingresar</Text>
          }
        </TouchableOpacity>
      </View>
      <Text style={styles.footer}>EduPulse v1.0</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7FAF9', justifyContent: 'center', padding: 28 },
  logoContainer: { alignItems: 'center', marginBottom: 36 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#E1F5EE', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoEmoji: { fontSize: 36 },
  titulo: { fontSize: 26, fontWeight: '700', color: '#0D3D2E' },
  subtitulo: { fontSize: 13, color: '#6B8C82', marginTop: 4 },
  formulario: { backgroundColor: '#fff', borderRadius: 16, padding: 22, elevation: 3 },
  label: { fontSize: 13, fontWeight: '600', color: '#2D4A42', marginBottom: 6, marginTop: 10 },
  input: { backgroundColor: '#F3F8F6', borderRadius: 10, padding: 13, fontSize: 15, borderWidth: 1, borderColor: '#D4EAE2' },
  boton: { backgroundColor: '#1D9E75', borderRadius: 12, padding: 15, alignItems: 'center', marginTop: 20 },
  botonDesactivado: { backgroundColor: '#A0CFC2' },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  footer: { textAlign: 'center', color: '#B0C4BC', fontSize: 12, marginTop: 28 },
});