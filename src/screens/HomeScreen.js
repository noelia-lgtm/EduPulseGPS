import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';

const CURSOS = [
  { id: 1, nombre: 'Ingeniería de Software', docente: 'Mg. Rodrigo Flores', hora: '08:00 - 10:00', asistencias: 14, totalClases: 16 },
  { id: 2, nombre: 'Cálculo III', docente: 'Dr. Ana Mamani', hora: '10:00 - 12:00', asistencias: 10, totalClases: 16 },
  { id: 3, nombre: 'Base de Datos II', docente: 'Ing. Luis Vargas', hora: '14:00 - 16:00', asistencias: 15, totalClases: 16 },
  { id: 4, nombre: 'Estadística Aplicada', docente: 'Mg. Rosa Cáceres', hora: '16:00 - 18:00', asistencias: 8, totalClases: 16 },
];

export default function HomeScreen({ navigation, route }) {
  const { estudiante } = route.params;

  return (
    <ScrollView style={styles.container}>

      <View style={styles.bienvenida}>
        <Text style={styles.saludo}>
          {'Hola, ' + estudiante.nombre.split(' ')[0] + ' 👋'}
        </Text>
        <Text style={styles.carrera}>{estudiante.carrera}</Text>
        <Text style={styles.ciclo}>{estudiante.ciclo}</Text>
      </View>

      <TouchableOpacity
        style={styles.botonGPS}
        onPress={() => navigation.navigate('Asistencia', { estudiante })}
      >
        <Text style={styles.botonTexto}>📍 Registrar Asistencia</Text>
        <Text style={styles.botonSub}>Toca para activar tu GPS</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>Mis cursos</Text>

      {CURSOS.map(function(curso) {
        var pct = Math.round((curso.asistencias / curso.totalClases) * 100);
        var color = pct >= 70 ? '#1D9E75' : '#D85A30';
        var barWidth = pct.toString() + '%';
        return (
          <View key={curso.id} style={styles.cursoCard}>
            <Text style={styles.cursoNombre}>{curso.nombre}</Text>
            <Text style={styles.cursoDocente}>{curso.docente}</Text>
            <Text style={styles.cursoHora}>{'🕐 ' + curso.hora}</Text>
            <View style={styles.barraContainer}>
              <View style={styles.barraFondo}>
                <View style={[styles.barraRelleno, { width: barWidth, backgroundColor: color }]} />
              </View>
              <Text style={[styles.barraPct, { color: color }]}>{pct + '%'}</Text>
            </View>
            {pct < 70 && (
              <Text style={styles.alerta}>⚠ Riesgo de perder el curso</Text>
            )}
          </View>
        );
      })}

      <View style={{ height: 30 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F8F7', padding: 16 },
  bienvenida: { backgroundColor: '#1D9E75', borderRadius: 16, padding: 20, marginBottom: 14 },
  saludo: { fontSize: 20, fontWeight: '700', color: '#fff' },
  carrera: { fontSize: 13, color: '#A8E6D1', marginTop: 4 },
  ciclo: { fontSize: 12, color: '#A8E6D1', marginTop: 2 },
  botonGPS: { backgroundColor: '#0D3D2E', borderRadius: 14, padding: 18, marginBottom: 20, alignItems: 'center' },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  botonSub: { color: '#7ABFAA', fontSize: 12, marginTop: 4 },
  titulo: { fontSize: 15, fontWeight: '600', color: '#1A2E29', marginBottom: 10 },
  cursoCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, elevation: 2 },
  cursoNombre: { fontSize: 14, fontWeight: '600', color: '#1A2E29', marginBottom: 4 },
  cursoDocente: { fontSize: 12, color: '#7A9A93', marginBottom: 2 },
  cursoHora: { fontSize: 12, color: '#7A9A93', marginBottom: 8 },
  barraContainer: { flexDirection: 'row', alignItems: 'center' },
  barraFondo: { flex: 1, backgroundColor: '#EEF4F2', borderRadius: 4, height: 6, overflow: 'hidden', marginRight: 8 },
  barraRelleno: { height: '100%', borderRadius: 4 },
  barraPct: { fontSize: 12, fontWeight: '600', width: 36, textAlign: 'right' },
  alerta: { fontSize: 11, color: '#B04020', marginTop: 6 },
});