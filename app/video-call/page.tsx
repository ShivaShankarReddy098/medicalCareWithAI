"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import { Video, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function VideoCallPage() {
  return (
    <ProtectedRoute>
      <VideoCallContent />
    </ProtectedRoute>
  );
}

function VideoCallContent() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isReady, setIsReady] = useState(false);
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasJoined = useRef(false);
  const zpInstanceRef = useRef<any>(null);

  const doctorId = searchParams.get("doctorId");
  const doctorName = searchParams.get("doctorName");

  useEffect(() => {
    if (!doctorId || !doctorName || !user) return;

    // Prevent multiple calls to joinRoom
    if (hasJoined.current) {
      console.log("Already joined, skipping...");
      return;
    }

    // Wait for container to be ready
    if (!containerRef.current) {
      console.log("Container not ready yet...");
      return;
    }

    hasJoined.current = true;
    console.log("Starting video call initialization...");

    const initMeeting = async () => {
      try {
        // Dynamically import ZegoCloud only on client side
        const { ZegoUIKitPrebuilt } = await import(
          "@zegocloud/zego-uikit-prebuilt"
        );

        // Clear the loading state
        if (containerRef.current) {
          containerRef.current.innerHTML = "";
        }

        // Generate a unique room ID based on doctor and user
        const roomID = `room_${doctorId}_${user.id}`;

        // ZegoCloud App credentials (you need to replace these with your actual credentials)
        // Get them from https://console.zegocloud.com/
        const appID = parseInt(process.env.NEXT_PUBLIC_ZEGO_APP_ID || "0");
        const serverSecret = process.env.NEXT_PUBLIC_ZEGO_SERVER_SECRET || "";

        if (!appID || !serverSecret || appID === 0) {
          console.error("ZegoCloud credentials not configured");
          alert(
            "Video call service is not configured. Please add ZEGO credentials to .env.local file."
          );
          hasJoined.current = false;
          return;
        }

        // Generate Kit Token
        const kitToken = ZegoUIKitPrebuilt.generateKitTokenForTest(
          appID,
          serverSecret,
          roomID,
          user.id,
          user.username
        );

        // Create instance
        const zp = ZegoUIKitPrebuilt.create(kitToken);
        zpInstanceRef.current = zp;

        console.log("Joining room:", roomID);

        // Request media permissions first
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });
          // Stop the test stream
          stream.getTracks().forEach((track) => track.stop());
          console.log("Media permissions granted");
        } catch (permissionError) {
          console.error("Media permission denied:", permissionError);
          alert(
            "Camera and microphone access is required for video calls. Please allow access and refresh the page."
          );
          hasJoined.current = false;
          return;
        }

        // Start the call
        await zp.joinRoom({
          container: containerRef.current,
          scenario: {
            mode: ZegoUIKitPrebuilt.OneONoneCall,
          },
          showScreenSharingButton: true,
          showPreJoinView: true,
          showRoomDetailsButton: true,
          showUserList: true,
          maxUsers: 2,
          layout: "Auto",
          showLayoutButton: false,
          onJoinRoom: () => {
            console.log("Successfully joined room");
            setIsReady(true);
          },
          onLeaveRoom: () => {
            console.log("Left room");
            hasJoined.current = false;
            zpInstanceRef.current = null;
            router.push("/doctors");
          },
        });
      } catch (error) {
        console.error("Error joining room:", error);
        hasJoined.current = false;
        zpInstanceRef.current = null;
      }
    };

    initMeeting();

    // Cleanup function
    return () => {
      console.log("Cleanup called");
      // Don't reset hasJoined immediately to prevent re-initialization
      if (zpInstanceRef.current) {
        zpInstanceRef.current = null;
      }
    };
  }, [doctorId, doctorName, user, router]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-indigo-900 to-purple-900">
      {/* Header */}
      <div className="bg-black bg-opacity-50 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/doctors"
              className="flex items-center gap-2 text-white hover:text-gray-300 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
              <span>Back to Doctors</span>
            </Link>

            <div className="h-6 w-px bg-gray-600"></div>

            <div className="flex items-center gap-2 text-white">
              <Video className="h-5 w-5" />
              <span className="font-medium">
                Video Consultation with {doctorName}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Video Call Container */}
      <div
        className="flex items-center justify-center p-4"
        style={{ height: "calc(100vh - 80px)" }}
      >
        <div
          ref={containerRef}
          className="w-full max-w-7xl h-full bg-gray-900 rounded-2xl shadow-2xl overflow-hidden"
        >
          {!isReady && (
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center text-white">
                <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mx-auto mb-4"></div>
                <p className="text-xl">Preparing video call...</p>
                <p className="text-sm text-gray-400 mt-2">
                  Please allow camera and microphone access when prompted
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Instructions */}
      <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg p-4 max-w-sm">
        <h3 className="font-bold text-gray-800 mb-2">Video Call Tips:</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Ensure good lighting for clear video</li>
          <li>• Use headphones to prevent echo</li>
          <li>• Find a quiet location</li>
          <li>• Keep your camera at eye level</li>
        </ul>
      </div>
    </div>
  );
}
