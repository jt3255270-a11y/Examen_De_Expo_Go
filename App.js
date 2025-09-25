import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, TextInput, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const logo = require('./assets/cateclogo.png');

const Stack = createNativeStackNavigator();

function MainScreen({ navigation }) {
  const [tareas, setTareas] = useState([]);
  const [editingId, setEditingId] = useState(null);

  const cargarTareas = async () => {
    try {
      const tareasGuardadas = await AsyncStorage.getItem('Tareas');
      if (tareasGuardadas) {
        setTareas(JSON.parse(tareasGuardadas));
      }
    } catch (error) {
      console.error('Error al cargar las tareas:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', cargarTareas);
    cargarTareas();
    return unsubscribe;
  }, [navigation]);

  const guardarTareas = async (nuevasTareas) => {
    try {
      await AsyncStorage.setItem('Tareas', JSON.stringify(nuevasTareas));
    } catch (error) {
      console.error('Error al guardar las tareas:', error);
    }
  };

  const eliminarTarea = (id) => {
    const nuevasTareas = tareas.filter(tarea => tarea.id !== id);
    setTareas(nuevasTareas);
    guardarTareas(nuevasTareas);
  };

  return (
    <View style={styles.container}>
      <Image source={logo} style={styles.logo} />
      <Text style={styles.title}>Lista de Tareas - CATEC</Text>
      <FlatList
        data={tareas}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.taskItemContainer}>
            <View style={styles.taskItem}>
              <Text style={styles.taskTitle}>{item.titulo}</Text>
              <Text style={styles.taskDescription}>{item.descripcion}</Text>
              <Text style={styles.dateText}>{item.fecha}</Text>
              <View style={styles.buttonContainer}>
                <TouchableOpacity 
                  style={styles.editButton} 
                  onPress={() => navigation.navigate('TaskForm', { task: item, isEdit: true })}
                >
                  <Text style={styles.buttonText}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteButton} onPress={() => eliminarTarea(item.id)}>
                  <Text style={styles.buttonText}>Eliminar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No hay tareas.</Text>}
        style={styles.flatList}
      />
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('TaskForm', { isEdit: false })}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
      <StatusBar style="auto" />
    </View>
  );
}

function TaskFormScreen({ route, navigation }) {
  const { task, isEdit } = route.params || { task: null, isEdit: false };
  const [titulo, setTitulo] = useState(isEdit ? task.titulo : '');
  const [descripcion, setDescripcion] = useState(isEdit ? task.descripcion : '');

  const handleSave = async () => {
    if (!titulo.trim() && !descripcion.trim()) {
      Alert.alert('Error', 'Ingrese Tarea');
      return;
    }
    try {
      const tareasGuardadas = await AsyncStorage.getItem('Tareas');
      let tareas = tareasGuardadas ? JSON.parse(tareasGuardadas) : [];

      if (isEdit) {
        tareas = tareas.map(t =>
          t.id === task.id ? { ...t, titulo, descripcion } : t // No update fecha on edit
        );
      } else {
        const newTask = {
          id: Date.now().toString(),
          titulo,
          descripcion,
          fecha: new Date().toLocaleDateString(),
        };
        tareas = [...tareas, newTask];
      }

      await AsyncStorage.setItem('Tareas', JSON.stringify(tareas));
      navigation.goBack();
    } catch (error) {
      console.error('Error al guardar la tarea:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isEdit ? 'Editar Tarea' : 'Nueva Tarea'}</Text>
      <TextInput
        style={styles.textInput}
        placeholder="Título"
        value={titulo}
        onChangeText={setTitulo}
      />
      <TextInput
        style={[styles.textInput, styles.descriptionInput]}
        placeholder="Descripción"
        value={descripcion}
        onChangeText={setDescripcion}
        multiline
      />
      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.buttonText}>Confirmar Tarea</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Main">
        <Stack.Screen name="Main" component={MainScreen} options={{ headerShown: false }} />
        <Stack.Screen name="TaskForm" component={TaskFormScreen} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E3F',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 50,
  },
  logo: {
    width: 150,
    height: 150,
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    color: '#FFFFFF',
    fontFamily: 'Arial',
    marginBottom: 16,
  },
  flatList: {
    width: '100%',
    paddingHorizontal: 10,
  },
  taskItemContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  taskItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#00AEEF',
    width: '80%',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginVertical: 5,
    borderRadius: 5,
  },
  taskTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: 'Arial',
  },
  taskDescription: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Arial',
    marginTop: 4,
  },
  dateText: {
    color: '#FFDD00',
    fontSize: 12,
    fontFamily: 'Arial',
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  editButton: {
    backgroundColor: '#00AEEF',
    padding: 8,
    borderRadius: 4,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#FF0000',
    padding: 8,
    borderRadius: 4,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Arial',
  },
  emptyText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    backgroundColor: '#FF0000',
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#FFFFFF',
    padding: 8,
    marginBottom: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
    color: '#000000',
    width: '80%',
  },
  descriptionInput: {
    height: 100,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#00AEEF',
    padding: 10,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 16,
  },
});