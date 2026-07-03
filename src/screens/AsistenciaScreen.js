import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, ScrollView, Platform,
} from 'react-native';
import * as Location from 'expo-location';

const AULAS = [
  { id: 1, nombre: 'Aula 204 Bloque B', curso: 'Ingeniería de Software', latitud: -16.409047, longitud: -71.537557, radio: 20, hora_inicio: '08:00', hora_fin: '10:00' },
  { id: 2, nombre: 'Aula 101 Bloque A', curso: 'Cálculo III', latitud: -16.409200, longitud: -71.537300, radio: 15, hora_inicio: '10:00', hora_fin: '12:00' },
  { id: 3, nombre: 'Lab Computación 3', curso: 'Base de Datos II', latitud: -16.408800, longitud: -71.537800, radio: 18, hora_inicio: '14:00', hora_fin: '16:00' },
];

function calcularDistancia(lat1, lon1, lat2, lon2) {
  var R = 6371000;
  var rad = function(g) { return g * Math.PI / 180; };
  var dLat = rad(lat2 - lat1);
  var dLon = rad(lon2 - lon1);
  var a = Math.sin(dLat/2) * Math.sin(dLat/2) + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon/2) * Math.sin(dLon/2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function AsistenciaScreen({ route }) {
  var params = route.params;
  var estudiante = params.estudiante;

  var permisoState = useState(null);
  var permisoGPS = permisoState[0];
  var setPermisoGPS = permisoState[1];

  var ubicacionState = useState(null);
  var ubicacion = ubicacionState[0];
  var setUbicacion = ubicacionState[1];

  var buscandoState = useState(false);
  var buscando = buscandoState[0];
  var setBuscando = buscandoState[1];

  var aulaState = useState(null);
  var aulaDetectada = aulaState[0];
  var setAulaDetectada = aulaState[1];

  var distanciasState = useState([]);
  var distancias = distanciasState[0];
  var setDistancias = distanciasState[1];

  var registrandoState = useState(false);
  var registrando = registrandoState[0];
  var setRegistrando = registrandoState[1];

  var resultadoState = useState(null);
  var resultado = resultadoState[0];
  var setResultado = resultadoState[1];

  var intervalRef = useRef(null);

  useEffect(function() {
    pedirPermisoGPS();
    return function() {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  async function pedirPermisoGPS() {
    var perm = await Location.requestForegroundPermissionsAsync();
    if (perm.status === 'granted') {
      setPermisoGPS(true);
      obtenerUbicacion();
      intervalRef.current = setInterval(obtenerUbicacion, 30000);
    } else {
      setPermisoGPS(false);
      Alert.alert('Permiso requerido', 'EduPulse necesita acceso a tu GPS.');
    }
  }

  async function obtenerUbicacion() {
    setBuscando(true);
    try {
      var pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      var coords = {
        latitud: pos.coords.latitude,
        longitud: pos.coords.longitude,
        precision: pos.coords.accuracy,
      };
      setUbicacion(coords);
      verificarAulas(coords);
    } catch(e) {
      Alert.alert('Error GPS', 'No se pudo obtener tu ubicación.');
    }
    setBuscando(false);
  }

  function verificarAulas(coords) {
    var resultados = AULAS.map(function(aula) {
      var dist = calcularDistancia(coords.latitud, coords.longitud, aula.latitud, aula.longitud);
      return {
        id: aula.id,
        nombre: aula.nombre,
        curso: aula.curso,
        radio: aula.radio,
        hora_inicio: aula.hora_inicio,
        hora_fin: aula.hora_fin,
        distancia: Math.round(dist),
        dentroDelAula: dist <= aula.radio,
      };
    });
    setDistancias(resultados);
    var dentro = null;
    for (var i = 0; i < resultados.length; i++) {
      if (resultados[i].dentroDelAula) {
        dentro = resultados[i];
        break;
      }
    }
    setAulaDetectada(dentro);
  }

  async function registrarAsistencia() {
    if (!aulaDetectada) {
      Alert.alert('No estás en el aula', 'Tu GPS indica que no estás dentro del aula.');
      return;
    }
    setRegistrando(true);
    await new Promise(function(r) { setTimeout(r, 2000); });
    setResultado({
      exito: true,
      mensaje: '¡Asistencia registrada!',
      aula: aulaDetectada.nombre,
      curso: aulaDetectada.curso,
      hora: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
    });
    setRegistrando(false);
  }

  return (
    <ScrollView style={styles.container}>

      {resultado !== null && (
        <View style={[styles.resultadoCard, { backgroundColor: resultado.exito ? '#E1F5EE' : '#FEF0EB' }]}>
          <Text style={styles.resultadoEmoji}>{resultado.exito ? '✅' : '❌'}</Text>
          <Text style={styles.resultadoTitulo}>{resultado.mensaje}</Text>
          {resultado.exito && (
            <View>
              <Text style={styles.resultadoDetalle}>{'📍 ' + resultado.aula}</Text>
              <Text style={styles.resultadoDetalle}>{'📚 ' + resultado.curso}</Text>
              <Text style={styles.resultadoDetalle}>{'🕐 ' + resultado.hora}</Text>
            </View>
          )}
        </View>
      )}

      <View style={styles.gpsCard}>
        <View style={styles.gpsHeader}>
          <Text style={styles.gpsTitulo}>📡 Tu ubicación GPS</Text>
          <TouchableOpacity onPress={obtenerUbicacion} disabled={buscando}>
            <Text style={styles.actualizarBtn}>{buscando ? '...' : '↻ Actualizar'}</Text>
          </TouchableOpacity>
        </View>
        {buscando ? (
          <View style={styles.buscandoContainer}>
            <ActivityIndicator color="#1D9E75" size="large" />
            <Text style={styles.buscandoTexto}>Obteniendo ubicación...</Text>
          </View>
        ) : ubicacion !== null ? (
          <View style={styles.coordRow}>
            <View style={styles.coordItem}>
              <Text style={styles.coordLabel}>Latitud</Text>
              <Text style={styles.coordValor}>{ubicacion.latitud.toFixed(5)}</Text>
            </View>
            <View style={styles.coordItem}>
              <Text style={styles.coordLabel}>Longitud</Text>
              <Text style={styles.coordValor}>{ubicacion.longitud.toFixed(5)}</Text>
            </View>
            <View style={styles.coordItem}>
              <Text style={styles.coordLabel}>Precisión</Text>
              <Text style={styles.coordValor}>{'±' + Math.round(ubicacion.precision) + 'm'}</Text>
            </View>
          </View>
        ) : (
          <TouchableOpacity style={styles.activarBtn} onPress={pedirPermisoGPS}>
            <Text style={styles.activarTexto}>📍 Toca para activar el GPS</Text>
          </TouchableOpacity>
        )}
      </View>

      {distancias.length > 0 && (
        <View>
          <Text style={styles.seccionTitulo}>Distancia a tus aulas</Text>
          {distancias.map(function(aula) {
            return (
              <View key={aula.id} style={[styles.aulaCard, aula.dentroDelAula ? styles.aulaActiva : null]}>
                <View style={styles.aulaRow}>
                  <View style={styles.aulaInfo}>
                    <Text style={styles.aulaNombre}>{aula.nombre}</Text>
                    <Text style={styles.aulaCurso}>{aula.curso}</Text>
                    <Text style={styles.aulaHora}>{'🕐 ' + aula.hora_inicio + ' - ' + aula.hora_fin}</Text>
                  </View>
                  <View>
                    <Text style={[styles.aulaDistancia, { color: aula.dentroDelAula ? '#1D9E75' : '#D85A30' }]}>
                      {aula.distancia + 'm'}
                    </Text>
                    <Text style={styles.aulaRadio}>{'Radio: ' + aula.radio + 'm'}</Text>
                  </View>
                </View>
                <Text style={[styles.aulaEstado, { color: aula.dentroDelAula ? '#085041' : '#7A9A93' }]}>
                  {aula.dentroDelAula ? '✓ Estás dentro del aula' : 'Te faltan ' + Math.max(0, aula.distancia - aula.radio) + 'm'}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      {ubicacion !== null && (
        <TouchableOpacity
          style={[styles.botonRegistrar, !aulaDetectada ? styles.botonDesactivado : null]}
          onPress={registrarAsistencia}
          disabled={registrando || !aulaDetectada}
        >
          {registrando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.botonTexto}>
              {aulaDetectada ? '✓ Registrar en ' + aulaDetectada.curso : '📍 Acércate al aula para registrar'}
            </Text>
          )}
        </TouchableOpacity>
      )}

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F8F7', padding: 16 },
  resultadoCard: { borderRadius: 14, padding: 18, alignItems: 'center', marginBottom: 14 },
  resultadoEmoji: { fontSize: 36, marginBottom: 8 },
  resultadoTitulo: { fontSize: 16, fontWeight: '700', marginBottom: 8, color: '#085041' },
  resultadoDetalle: { fontSize: 13, color: '#2D6A57', marginBottom: 3 },
  gpsCard: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 14, elevation: 2 },
  gpsHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  gpsTitulo: { fontSize: 15, fontWeight: '600', color: '#1A2E29' },
  actualizarBtn: { fontSize: 13, color: '#1D9E75', fontWeight: '600' },
  buscandoContainer: { alignItems: 'center', padding: 20 },
  buscandoTexto: { color: '#7A9A93', fontSize: 13, marginTop: 10 },
  coordRow: { flexDirection: 'row' },
  coordItem: { flex: 1, backgroundColor: '#F3F8F6', borderRadius: 8, padding: 10, alignItems: 'center', marginHorizontal: 3 },
  coordLabel: { fontSize: 10, color: '#7A9A93', marginBottom: 3 },
  coordValor: { fontSize: 11, fontWeight: '600', color: '#1A2E29' },
  activarBtn: { backgroundColor: '#E1F5EE', borderRadius: 10, padding: 16, alignItems: 'center' },
  activarTexto: { color: '#085041', fontSize: 13, fontWeight: '500' },
  seccionTitulo: { fontSize: 15, fontWeight: '600', color: '#1A2E29', marginBottom: 10 },
  aulaCard: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: 'transparent', elevation: 2 },
  aulaActiva: { borderColor: '#1D9E75', backgroundColor: '#F0FBF7' },
  aulaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  aulaInfo: { flex: 1, marginRight: 8 },
  aulaNombre: { fontSize: 13, fontWeight: '600', color: '#1A2E29' },
  aulaCurso: { fontSize: 11, color: '#7A9A93', marginTop: 2 },
  aulaHora: { fontSize: 11, color: '#7A9A93', marginTop: 2 },
  aulaDistancia: { fontSize: 18, fontWeight: '700', textAlign: 'right' },
  aulaRadio: { fontSize: 10, color: '#B0C4BC', marginTop: 2, textAlign: 'right' },
  aulaEstado: { fontSize: 11 },
  botonRegistrar: { backgroundColor: '#1D9E75', borderRadius: 14, padding: 17, alignItems: 'center', marginTop: 6 },
  botonDesactivado: { backgroundColor: '#B0D4C8' },
  botonTexto: { color: '#fff', fontSize: 14, fontWeight: '700' },
});