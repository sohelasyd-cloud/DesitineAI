import React, { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { BsMoonFill, BsSunFill, BsChatDots, BsX } from "react-icons/bs";

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { type: "bot", text: "Hello! How can I assist you today?" }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [isChatOpen, setIsChatOpen] = useState(false); // State to handle chat window

  // Apply theme on component mount and theme toggle
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Theme toggle function
  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === "light" ? "dark" : "light"));
  };

  const generateAnswer = async () => {
    if (inputValue.trim() === "") return;

    setMessages((prevMessages) => [
      ...prevMessages,
      { type: "user", text: inputValue }
    ]);

    setLoading(true);
    try {
      const response = await axios({
        url: "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=AIzaSyBQt_uwdJJimsn9ZPulwvMjog81LTwIN0s",
        method: "post",
        data: {
          contents: [
            {
              parts: [{ text: inputValue }]
            }
          ]
        }
      });

      const botResponse = response.data.candidates[0].content.parts[0].text;
      setMessages((prevMessages) => [
        ...prevMessages,
        { type: "bot", text: botResponse }
      ]);
    } catch (error) {
      console.error("Error fetching bot response:", error);
      setMessages((prevMessages) => [
        ...prevMessages,
        { type: "bot", text: "Oops! Something went wrong. Please try again." }
      ]);
    }
    setLoading(false);
    setInputValue("");
  };

  return (
    <>
      {/* Floating Chat Button */}
      {!isChatOpen && (
        <div className="fixed bottom-10 right-10 z-50">
          <button
            onClick={() => setIsChatOpen(true)}
            className="p-4 bg-blue-500 rounded-full shadow-lg text-white hover:bg-blue-600 transition-all"
          >
            <BsChatDots size={24} />
          </button>
        </div>
      )}

      {/* Chatbot Container */}
      {isChatOpen && (
        <div className="fixed bottom-4 right-4 z-50 w-80 bg-white dark:bg-gray-700 rounded-lg shadow-lg overflow-hidden flex flex-col h-3/4 max-h-[500px] transition-all">
          {/* Header with Close and Theme Toggle */}
          <div className="flex justify-between items-center bg-[#111827] dark:bg-gray-800 p-4 text-white">
            <h2 className="text-lg">Chatbot</h2>
            <div className="flex space-x-2">
              {/* Theme Toggle */}
              <button onClick={toggleTheme} className="p-1 rounded-full">
                {theme === "light" ? <BsMoonFill size={18} /> : <BsSunFill size={18} />}
              </button>
              {/* Close Chat */}
              <button
                onClick={() => setIsChatOpen(false)}
                className="p-1 rounded-full bg-red-500 hover:bg-red-600 transition-all"
              >
                <BsX size={24} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-gray-100 dark:bg-gray-800 transition-all">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${msg.type === "bot" ? "justify-start" : "justify-end"}`}
              >
                <div
                  className={`max-w-lg px-4 py-3 text-sm rounded-lg shadow-md whitespace-pre-wrap ${
                    msg.type === "bot"
                      ? "bg-gray-300 text-gray-900 dark:bg-gray-600 dark:text-gray-200"
                      : "bg-blue-500 text-white"
                  }`}
                >
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="max-w-lg px-4 py-3 text-sm rounded-lg bg-gray-200 text-gray-900 dark:bg-gray-600 dark:text-gray-200 shadow-md">
                  Typing...
                </div>
              </div>
            )}
          </div>

          {/* Input and Send Button */}
          <div className="border-t border-gray-200 dark:border-gray-600 p-4 flex items-center space-x-2 bg-gray-100 dark:bg-gray-700 transition-all">
            <Input
              className="flex-1 text-sm rounded-full border border-gray-300 dark:border-gray-600 focus:border-blue-500 focus:ring focus:ring-blue-200 focus:outline-none px-4 py-2 shadow-sm bg-white dark:bg-gray-600 text-gray-900 dark:text-gray-200"
              placeholder="Type your message..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && generateAnswer()}
            />
            <Button
              onClick={generateAnswer}
              className="bg-blue-500 text-white hover:bg-blue-600 rounded-full px-6 py-2 text-sm shadow-md transition-all"
              disabled={loading}
            >
              Send
            </Button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
