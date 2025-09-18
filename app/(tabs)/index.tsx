import AsyncStorage from "@react-native-async-storage/async-storage";
import DateTimePicker from "@react-native-community/datetimepicker";
import * as Notifications from 'expo-notifications';
import React, { useEffect, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Keyboard,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Modal from "react-native-modal";

const { width } = Dimensions.get('window');

type Task = {
  text: string;
  done: boolean;
  completedAt?: string;
  dueDateTime?: string;
  id: string; // Add unique ID for better key management
  priority?: 'high' | 'medium' | 'low';
};

type FilterType = 'all' | 'pending' | 'completed';

export default function Index() {
  const [task, setTask] = useState("");
  const [tasks, setTasks] = useState<Task[]>([]);
  const [dueDate, setDueDate] = useState("");
  const [dueTime, setDueTime] = useState("");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [editTask, setEditTask] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editDueTime, setEditDueTime] = useState("");
  const [showEditDatePicker, setShowEditDatePicker] = useState(false);
  const [showEditTimePicker, setShowEditTimePicker] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [editPriority, setEditPriority] = useState<'high' | 'medium' | 'low'>('medium');

  // Animation values
  const [fadeAnim] = useState(new Animated.Value(0));
  const [slideAnim] = useState(new Animated.Value(-width));

  useEffect(() => {
    // Animate app entrance
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // useEffect(() => {
  //   Notifications.requestPermissionsAsync();
  //   Notifications.setNotificationHandler({
  //     handleNotification: async () => ({
  //       shouldShowBanner: true, // 🔥 Replaces shouldShowAlert
  //       shouldPlaySound: true,
  //       shouldSetBadge: true,
  //     }),
  //   });

  // }, []);

  // Load tasks from storage
  useEffect(() => {
    const loadTasks = async () => {
      try {
        const stored = await AsyncStorage.getItem("tasks");
        if (stored) setTasks(JSON.parse(stored));
      } catch (error) {
        console.error('Failed to load tasks:', error);
      }
    };
    loadTasks();
  }, []);

  // Save tasks to storage
  const saveTasks = async (newTasks: Task[]) => {
    try {
      setTasks(newTasks);
      await AsyncStorage.setItem("tasks", JSON.stringify(newTasks));
    } catch (error) {
      console.error('Failed to save tasks:', error);
      Alert.alert('Error', 'Failed to save tasks. Please try again.');
    }
  };

  // Generate unique ID
  const generateId = () => Math.random().toString(36).substr(2, 9);

  // Add task
  const handleAddTask = async () => {
    if (task.trim() === "") {
      Alert.alert("Missing Task", "Please enter a task description.");
      return;
    }
    if (!dueDate) {
      Alert.alert("Missing Date", "Please choose a due date.");
      return;
    }
    if (!dueTime) {
      Alert.alert("Missing Time", "Please choose a due time.");
      return;
    }

    const dueDateTimeISO = `${dueDate}T${dueTime}`; // ISO format
const newTask: Task = {
  id: generateId(),
  text: task,
  done: false,
  dueDateTime: dueDateTimeISO,
  priority
};
const updated = [...tasks, newTask];
saveTasks(updated);

const now = new Date();
const due = new Date(dueDateTimeISO);

// Prevent scheduling past notifications
if (due <= now) {
  console.warn("Due time is in the past. Skipping notification.");
  return;
}

if (
  now.getFullYear() === due.getFullYear() &&
  now.getMonth() === due.getMonth() &&
  now.getDate() === due.getDate() &&
  now.getHours() === due.getHours() &&
  now.getMinutes() === due.getMinutes()
) {
  // If due time is now, trigger immediately
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Task Reminder",
      body: `It's time for: ${task}`,
    },
    trigger: null, // ✅ Send immediately
  });
} else {
  // ✅ Properly schedule notification for a future date
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Task Reminder",
      body: `It's time for: ${task}`,
    },
    trigger: { 
       type: Notifications.SchedulableTriggerInputTypes.DATE,
       date: now < due ? due : new Date(now.getTime() + 5 * 1000),
     }, // ✅ Correct way to schedule at a specific date
  });
}


    // Reset input fields
    setTask("");
    setDueDate("");
    setDueTime("");
    setPriority('medium');
    Keyboard.dismiss();
  };

  // Open edit modal
  const handleEditTask = (id: string) => {
    const index = tasks.findIndex(task => task.id === id);
    if (index === -1) return;
    setEditIndex(index);
    setEditTask(tasks[index].text);
    setEditPriority(tasks[index].priority || 'medium');
    if (tasks[index].dueDateTime) {
      const [date, time] = tasks[index].dueDateTime.split(" ");
      setEditDueDate(date);
      setEditDueTime(time);
    } else {
      setEditDueDate("");
      setEditDueTime("");
    }
    setEditModalVisible(true);
  };

  // Save edited task
  const handleSaveEditTask = () => {
    if (editTask.trim() === "") {
      Alert.alert("Missing Task", "Please enter a task description.");
      return;
    }
    if (!editDueDate) {
      Alert.alert("Missing Date", "Please choose a due date.");
      return;
    }
    if (!editDueTime) {
      Alert.alert("Missing Time", "Please choose a due time.");
      return;
    }
    const dueDateTime = `${editDueDate} ${editDueTime}`;
    const updated = [...tasks];
    if (editIndex !== null) {
      updated[editIndex] = {
        ...updated[editIndex],
        text: editTask,
        dueDateTime,
        priority: editPriority, // Fix: update priority
      };
      saveTasks(updated);
    }
    setEditModalVisible(false);
    resetEditState();
  };

  const resetEditState = () => {
    setEditIndex(null);
    setEditTask("");
    setEditDueDate("");
    setEditDueTime("");
    setEditPriority('medium');
  };

  // Delete task with confirmation
  const handleDeleteTask = (id: string) => {
    Alert.alert(
      "Delete Task",
      "Are you sure you want to delete this task?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            const updated = tasks.filter(task => task.id !== id);
            saveTasks(updated);
          }
        }
      ]
    );
  };

  const toggleTaskDone = (id: string) => {
    const updated = tasks.map(task =>
      task.id === id
        ? {
          ...task,
          done: !task.done,
          completedAt: !task.done ? new Date().toLocaleString() : undefined,
        }
        : task
    );
    saveTasks(updated);
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    switch (filter) {
      case 'pending':
        return !task.done;
      case 'completed':
        return task.done;
      default:
        return true;
    }
  });

  // Sort tasks by priority and due date
  const sortedTasks = filteredTasks.sort((a, b) => {
    // First sort by completion status
    if (a.done !== b.done) {
      return a.done ? 1 : -1;
    }

    // Then by priority
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    const aPriority = priorityOrder[a.priority || 'medium'];
    const bPriority = priorityOrder[b.priority || 'medium'];

    if (aPriority !== bPriority) {
      return aPriority - bPriority;
    }

    // Finally by due date
    if (a.dueDateTime && b.dueDateTime) {
      return new Date(a.dueDateTime).getTime() - new Date(b.dueDateTime).getTime();
    }

    return 0;
  });

  const getPriorityColor = (priority: string = 'medium') => {
    switch (priority) {
      case 'high': return '#FF6B6B';
      case 'medium': return '#4ECDC4';
      case 'low': return '#95E1D3';
      default: return '#4ECDC4';
    }
  };

  const getPriorityIcon = (priority: string = 'medium') => {
    switch (priority) {
      case 'high': return '🔥';
      case 'medium': return '⚡';
      case 'low': return '🌱';
      default: return '⚡';
    }
  };

  const isOverdue = (dueDateTime: string) => {
    return new Date(dueDateTime) < new Date();
  };

  const PrioritySelector = ({ value, onValueChange, style = {} }: any) => (
    <View style={[styles.priorityContainer, style]}>
      <Text style={styles.priorityLabel}>Priority:</Text>
      <View style={styles.priorityButtons}>
        {(['high', 'medium', 'low'] as const).map((p) => (
          <Pressable
            key={p}
            style={[
              styles.priorityButton,
              { backgroundColor: value === p ? getPriorityColor(p) : '#f0f0f0' }
            ]}
            onPress={() => onValueChange(p)}
          >
            <Text style={[
              styles.priorityButtonText,
              { color: value === p ? '#fff' : '#666' }
            ]}>
              {getPriorityIcon(p)} {p.charAt(0).toUpperCase() + p.slice(1)}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fa" />

      <Animated.View style={[styles.header, { transform: [{ translateX: slideAnim }] }]}>
        <Text style={styles.title}>📝 My Tasks</Text>
        <Text style={styles.subtitle}>
          {tasks.filter(t => !t.done).length} pending • {tasks.filter(t => t.done).length} completed
        </Text>
      </Animated.View>

      {/* Filter Tabs */}
      <View style={styles.filterContainer}>
        {([['all', 'All'], ['pending', 'Pending'], ['completed', 'Done']] as const).map(([key, label]) => (
          <Pressable
            key={key}
            style={[
              styles.filterButton,
              filter === key && styles.filterButtonActive
            ]}
            onPress={() => setFilter(key)}
          >
            <Text style={[
              styles.filterButtonText,
              filter === key && styles.filterButtonTextActive
            ]}>
              {label}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Add Task Section */}
      {filter === 'all' && (
        <View style={styles.addTaskSection}>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.taskInput}
              placeholder="What do you need to do?"
              placeholderTextColor="#999"
              value={task}
              onChangeText={setTask}
              multiline
            />
          </View>

          <View style={styles.dateTimeRow}>
            <Pressable
              style={styles.dateTimeButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateTimeButtonText}>
                📅 {dueDate || 'Date'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.dateTimeButton}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.dateTimeButtonText}>
                ⏰ {dueTime || 'Time'}
              </Text>
            </Pressable>
          </View>

          <PrioritySelector value={priority} onValueChange={setPriority} />

          <Pressable style={styles.addButton} onPress={handleAddTask}>
            <Text style={styles.addButtonText}>✨ Add Task</Text>
          </Pressable>
        </View>
      )}

      {/* Tasks List */}
      <FlatList
        data={sortedTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Animated.View style={styles.taskItem}>
            <View style={[
              styles.priorityIndicator,
              { backgroundColor: getPriorityColor(item.priority) }
            ]} />

            <Pressable
              onPress={() => toggleTaskDone(item.id)}
              style={styles.taskContent}
            >
              <View style={styles.taskHeader}>
                <Text style={[
                  styles.taskText,
                  item.done && styles.taskDone,
                  item.dueDateTime && isOverdue(item.dueDateTime) && !item.done && styles.overdue
                ]}>
                  {item.text}
                </Text>
                <Text style={styles.priorityIcon}>
                  {getPriorityIcon(item.priority)}
                </Text>
              </View>

              {item.dueDateTime && (
                <Text style={[
                  styles.dueTime,
                  isOverdue(item.dueDateTime) && !item.done && styles.overdueText
                ]}>
                  📍 Due: {new Date(item.dueDateTime).toLocaleString()}
                  {isOverdue(item.dueDateTime) && !item.done && ' (Overdue)'}
                </Text>
              )}

              {item.done && item.completedAt && (
                <Text style={styles.completedTime}>
                  ✅ Completed: {item.completedAt}
                </Text>
              )}
            </Pressable>

            <View style={styles.taskActions}>
              <Pressable
                style={styles.actionButton}
                onPress={() => handleEditTask(item.id)}
              >
                <Text style={styles.editText}>✏️</Text>
              </Pressable>
              <Pressable
                style={styles.actionButton}
                onPress={() => handleDeleteTask(item.id)}
              >
                <Text style={styles.deleteText}>🗑️</Text>
              </Pressable>
            </View>
          </Animated.View>
        )}
        style={styles.taskList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>📋</Text>
            <Text style={styles.emptyStateText}>
              {filter === 'all' ? 'No tasks yet!' :
                filter === 'pending' ? 'No pending tasks!' : 'No completed tasks!'}
            </Text>
            <Text style={styles.emptyStateSubtext}>
              {filter === 'all' ? 'Add your first task above' : ''}
            </Text>
          </View>
        }
      />

      {/* Date/Time Pickers */}
      {showDatePicker && (
        <DateTimePicker
          value={dueDate ? new Date(dueDate) : new Date()}
          mode="date"
          display="default"
          minimumDate={new Date()}
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              const yyyy = selectedDate.getFullYear();
              const mm = String(selectedDate.getMonth() + 1).padStart(2, "0");
              const dd = String(selectedDate.getDate()).padStart(2, "0");
              setDueDate(`${yyyy}-${mm}-${dd}`);
            }
          }}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={dueTime ? new Date(`${dueDate}T${dueTime}`) : new Date()}
          mode="time"
          display="default"
          onChange={(event, selectedTime) => {
            setShowTimePicker(false);
            if (selectedTime) {
              const hh = String(selectedTime.getHours()).padStart(2, "0");
              const min = String(selectedTime.getMinutes()).padStart(2, "0");
              setDueTime(`${hh}:${min}`);
            }
          }}
        />
      )}

      {/* Edit Modal */}
      <Modal
        isVisible={editModalVisible}
        backdropOpacity={0.5}
        style={styles.modal}
      >
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>✏️ Edit Task</Text>
          </View>

          <TextInput
            style={styles.taskInput}
            placeholder="Edit your task..."
            placeholderTextColor="#999"
            value={editTask}
            onChangeText={setEditTask}
            multiline
          />

          <View style={styles.dateTimeRow}>
            <Pressable
              style={styles.dateTimeButton}
              onPress={() => setShowEditDatePicker(true)}
            >
              <Text style={styles.dateTimeButtonText}>
                📅 {editDueDate || 'Date'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.dateTimeButton}
              onPress={() => setShowEditTimePicker(true)}
            >
              <Text style={styles.dateTimeButtonText}>
                ⏰ {editDueTime || 'Time'}
              </Text>
            </Pressable>
          </View>

          <PrioritySelector
            value={editPriority}
            onValueChange={setEditPriority}
            style={styles.modalPriority}
          />

          <View style={styles.modalButtonRow}>
            <Pressable style={styles.saveButton} onPress={handleSaveEditTask}>
              <Text style={styles.saveButtonText}>💾 Save</Text>
            </Pressable>
            <Pressable
              style={styles.cancelButton}
              onPress={() => {
                setEditModalVisible(false);
                resetEditState();
              }}
            >
              <Text style={styles.cancelButtonText}>❌ Cancel</Text>
            </Pressable>
          </View>
        </View>

        {showEditDatePicker && (
          <DateTimePicker
            value={editDueDate ? new Date(editDueDate) : new Date()}
            mode="date"
            display="default"
            minimumDate={new Date()}
            onChange={(event, selectedDate) => {
              setShowEditDatePicker(false);
              if (selectedDate) {
                const yyyy = selectedDate.getFullYear();
                const mm = String(selectedDate.getMonth() + 1).padStart(2, "0");
                const dd = String(selectedDate.getDate()).padStart(2, "0");
                setEditDueDate(`${yyyy}-${mm}-${dd}`);
              }
            }}
          />
        )}

        {showEditTimePicker && (
          <DateTimePicker
            value={editDueTime ? new Date(`${editDueDate}T${editDueTime}`) : new Date()}
            mode="time"
            display="default"
            onChange={(event, selectedTime) => {
              setShowEditTimePicker(false);
              if (selectedTime) {
                const hh = String(selectedTime.getHours()).padStart(2, "0");
                const min = String(selectedTime.getMinutes()).padStart(2, "0");
                setEditDueTime(`${hh}:${min}`);
              }
            }}
          />
        )}
      </Modal>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    paddingTop: Platform.OS === 'ios' ? 50 : 30,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: '#2c3e50',
    textAlign: "center",
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: '#e9ecef',
    marginHorizontal: 2,
    borderRadius: 20,
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6c757d',
  },
  filterButtonTextActive: {
    color: '#fff',
  },
  addTaskSection: {
    backgroundColor: '#fff',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputContainer: {
    marginBottom: 16,
  },
  taskInput: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#2c3e50',
    minHeight: 50,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  dateTimeRow: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 10,
  },
  dateTimeButton: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    alignItems: 'center',
  },
  dateTimeButtonText: {
    fontSize: 14,
    color: '#495057',
    fontWeight: '500',
  },
  priorityContainer: {
    marginBottom: 16,
  },
  priorityLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: 8,
  },
  priorityButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  priorityButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  addButton: {
    backgroundColor: '#28a745',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#28a745',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  taskList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  taskItem: {
    backgroundColor: '#fff',
    marginBottom: 12,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
  },
  priorityIndicator: {
    width: 4,
    height: '100%',
  },
  taskContent: {
    flex: 1,
    padding: 16,
  },
  taskHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  taskText: {
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: '500',
    flex: 1,
    lineHeight: 22,
  },
  taskDone: {
    textDecorationLine: "line-through",
    color: '#6c757d',
    opacity: 0.7,
  },
  overdue: {
    color: '#dc3545',
    fontWeight: '600',
  },
  priorityIcon: {
    fontSize: 16,
    marginLeft: 8,
  },
  dueTime: {
    fontSize: 12,
    color: '#007AFF',
    marginTop: 4,
    fontWeight: '500',
  },
  overdueText: {
    color: '#dc3545',
    fontWeight: '600',
  },
  completedTime: {
    fontSize: 12,
    color: '#28a745',
    marginTop: 4,
    fontStyle: 'italic',
  },
  taskActions: {
    flexDirection: 'row',
    paddingHorizontal: 8,
  },
  actionButton: {
    padding: 8,
  },
  editText: {
    fontSize: 20,
  },
  deleteText: {
    fontSize: 18,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6c757d',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#adb5bd',
  },
  modal: {
    justifyContent: 'center',
    margin: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  modalPriority: {
    marginBottom: 20,
  },
  modalButtonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#28a745',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#28a745',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#6c757d',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});