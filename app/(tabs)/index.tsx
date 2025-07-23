import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  StyleSheet,
  Keyboard,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Task = {
  text: string;
  done: boolean;
};

export default function Index() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentTime, setCurrentTime] = useState("");

  // ⏱️ Update current time
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString());
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // 🔁 Load tasks from storage
  useEffect(() => {
    const loadTasks = async () => {
      const stored = await AsyncStorage.getItem("tasks");
      if (stored) setTasks(JSON.parse(stored));
    };
    loadTasks();
  }, []);

  // 💾 Save tasks to storage
  const saveTasks = async (newTasks: Task[]) => {
    setTasks(newTasks);
    await AsyncStorage.setItem("tasks", JSON.stringify(newTasks));
  };

  // ➕ Add task
  const handleAddTask = () => {
    if (task.trim() === "") return;
    const newTask: Task = { text: task, done: false };
    const updated = [...tasks, newTask];
    saveTasks(updated);
    setTask("");
    Keyboard.dismiss();
  };

  // ❌ Delete task
  const handleDeleteTask = (index: number) => {
    const updated = tasks.filter((_, i) => i !== index);
    saveTasks(updated);
  };
const toggleTaskDone = (index: number) => {
  const updated = [...tasks];
  updated[index].done = !updated[index].done;
  saveTasks(updated);
};

  return (
    <View style={styles.container}>
      <Text style={styles.time}>{currentTime}</Text>
      <Text style={styles.title}>To-Do List</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Enter a task"
          value={task}
          onChangeText={setTask}
        />
        <Pressable style={styles.addButton} onPress={handleAddTask}>
          <Text style={styles.addButtonText}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View style={styles.taskItem}>
            <Pressable onPress={() => toggleTaskDone(index)} style={{ flex: 1 }}>
              <Text style={[styles.taskText, item.done && styles.taskDone]}>
                {item.text}
              </Text>
            </Pressable>
            <Pressable onPress={() => handleDeleteTask(index)}>
              <Text style={styles.deleteText}>❌</Text>
            </Pressable>
          </View>
        )}

        style={styles.taskList}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: "#f5f5f5",
  },
  time: {
    fontSize: 38,
    fontWeight: "bold",
    // fontWeight: "600",
    color: "black",
    marginBottom: 10,
    textAlign: "center",
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  inputRow: {
    flexDirection: "row",
    marginBottom: 20,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    elevation: 2,
  },
  addButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    justifyContent: "center",
    marginLeft: 10,
    borderRadius: 6,
  },
  addButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  taskList: {
    marginTop: 10,
  },
  taskItem: {
    backgroundColor: "#fff",
    padding: 12,
    marginBottom: 10,
    borderRadius: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 2,
  },
  taskText: {
    fontSize: 16,
  },
  deleteText: {
    fontSize: 18,
    color: "red",
  },
  taskDone: {
  textDecorationLine: "line-through",
  color: "green",
},

});
