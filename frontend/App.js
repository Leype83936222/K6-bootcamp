import React, { useState, useEffect } from "react";
import { View, Text, TextInput, Button, FlatList, SafeAreaView } from "react-native";

/*
  NOTE: When running on Android emulator, use http://10.0.2.2:5000
  For iOS simulator or server on same machine you may use http://localhost:5000
*/
const BASE_URL = "http://192.168.203.73:5000";

export default function App() {
  const [token, setToken] = useState(null);
  const [email, setEmail] = useState("test@test.com");
  const [password, setPassword] = useState("1234");
  const [posts, setPosts] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    if (token) fetchPosts();
  }, [token]);

  async function doLogin() {
    const res = await fetch(`${BASE_URL}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (res.ok) {
      const j = await res.json();
      setToken(j.token);
    } else {
      alert("Login failed");
    }
  }

  async function doLogout() {
    await fetch(`${BASE_URL}/api/logout`, { method: "POST" });
    setToken(null);
    setPosts([]);
  }

  async function fetchPosts() {
    const res = await fetch(`${BASE_URL}/api/posts`);
    const j = await res.json();
    setPosts(j);
  }

  async function addPost() {
    if (!text.trim()) return;
    const res = await fetch(`${BASE_URL}/api/posts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ text }),
    });
    if (res.ok) {
      setText("");
      fetchPosts();
    } else {
      alert("Failed to add post");
    }
  }

  if (!token) {
    return (
      <SafeAreaView style={{ padding: 20 }}>
        <Text style={{ fontSize: 20, marginBottom: 10 }}>Login</Text>
        <Text>Email</Text>
        <TextInput value={email} onChangeText={setEmail} style={{ borderWidth: 1, marginBottom: 8 }} />
        <Text>Password</Text>
        <TextInput value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, marginBottom: 8 }} />
        <Button title="Login" onPress={doLogin} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ padding: 20, flex: 1 }}>
      <Text style={{ fontSize: 20 }}>Welcome</Text>
      <View style={{ flexDirection: "row", marginTop: 10 }}>
        <TextInput
          placeholder="New post"
          value={text}
          onChangeText={setText}
          style={{ borderWidth: 1, flex: 1, marginRight: 8 }}
        />
        <Button title="Add" onPress={addPost} />
      </View>
      <FlatList
        style={{ marginTop: 12 }}
        data={posts}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <Text style={{ padding: 8, borderBottomWidth: 1 }}>{item.text}</Text>}
      />
      <View style={{ marginTop: 12 }}>
        <Button title="Logout" onPress={doLogout} color="red" />
      </View>
    </SafeAreaView>
  );
}
