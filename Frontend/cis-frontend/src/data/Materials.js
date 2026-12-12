export const materials = {
  cameras: {
    title: "CCTV Cameras",
    description: "Choose the right camera for your security needs.",
    items: [
      {
        id: "dome-camera",
        name: "Dome Camera",
        description: "Ideal for indoor CCTV monitoring.",
        image: "https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=1000",
        price: 1200,
        unit: "piece",
        options: [
          { label: "Resolution", values: ["2MP", "4MP", "5MP"] },
          { label: "Technology", values: ["Analog", "IP"] }
        ]
      },
      {
        id: "bullet-camera",
        name: "Bullet Camera",
        description: "Designed for outdoor security monitoring.",
        image: "https://images.unsplash.com/photo-1558008258-3256797b43f3?w=1000",
        price: 1400,
        unit: "piece",
        options: [
          { label: "Resolution", values: ["2MP", "4MP", "5MP"] },
          { label: "Technology", values: ["Analog", "IP"] }
        ]
      },
      {
        id: "ptz-camera",
        name: "PTZ Camera",
        description: "Camera with pan, tilt and zoom functionality.",
        image: "https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=1000",
        price: 4500,
        unit: "piece",
        options: [
          { label: "Resolution", values: ["2MP", "4MP", "5MP"] },
          { label: "Connectivity", values: ["IP", "Wi-Fi"] }
        ]
      },
      {
        id: "wifi-camera",
        name: "Wi-Fi Camera",
        description: "Wireless camera for convenient monitoring.",
        image: "https://images.unsplash.com/photo-1582192903431-0c9b3e5a9e9a?w=1000",
        price: 1800,
        unit: "piece",
        options: [
          { label: "Resolution", values: ["2MP", "4MP"] },
          { label: "Storage", values: ["Memory Card", "Cloud"] }
        ]
      }
    ]
  },

  "dvr-nvr": {
    title: "DVR / NVR",
    description: "Select a recording device for your cameras.",
    items: [
      {
        id: "4-channel-dvr",
        name: "4 Channel DVR",
        description: "Recording device for up to four compatible camera channels.",
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1000",
        price: 2000,
        unit: "piece",
        options: [{ label: "Technology", values: ["HD Analog", "IP Compatible"] }]
      },
      {
        id: "8-channel-dvr",
        name: "8 Channel DVR",
        description: "Recording device for up to eight compatible camera channels.",
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1000",
        price: 3500,
        unit: "piece",
        options: [{ label: "Technology", values: ["HD Analog", "IP Compatible"] }]
      },
      {
        id: "16-channel-dvr",
        name: "16 Channel DVR",
        description: "Recording device for larger CCTV installations.",
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1000",
        price: 5500,
        unit: "piece",
        options: [{ label: "Technology", values: ["HD Analog", "IP Compatible"] }]
      },
      {
        id: "nvr",
        name: "Network Video Recorder",
        description: "Recorder designed for IP camera systems.",
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1000",
        price: 4000,
        unit: "piece",
        options: [{ label: "Channels", values: ["4 Channel", "8 Channel", "16 Channel"] }]
      }
    ]
  },

  "hard-disk": {
    title: "Hard Disk",
    description: "Choose storage for CCTV recordings.",
    items: [
      {
        id: "500gb-hard-disk",
        name: "500GB Hard Disk",
        description: "Storage option for smaller CCTV systems.",
        image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=1000",
        price: 1800,
        unit: "piece",
        options: [{ label: "Type", values: ["Surveillance HDD"] }]
      },
      {
        id: "1tb-hard-disk",
        name: "1TB Hard Disk",
        description: "Storage for regular CCTV recording requirements.",
        image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=1000",
        price: 2800,
        unit: "piece",
        options: [{ label: "Type", values: ["Surveillance HDD"] }]
      },
      {
        id: "2tb-hard-disk",
        name: "2TB Hard Disk",
        description: "Higher storage capacity for longer recording retention.",
        image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=1000",
        price: 4200,
        unit: "piece",
        options: [{ label: "Type", values: ["Surveillance HDD"] }]
      },
      {
        id: "4tb-hard-disk",
        name: "4TB Hard Disk",
        description: "Higher-capacity storage for larger installations.",
        image: "https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=1000",
        price: 6500,
        unit: "piece",
        options: [{ label: "Type", values: ["Surveillance HDD"] }]
      }
    ]
  },

  "wire-cable": {
    title: "Wire / Cable",
    description: "Choose the cable for your installation.",
    items: [
      {
        id: "3plus1-cable",
        name: "3+1 CCTV Cable",
        description: "Commonly used for analog CCTV camera connections.",
        image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1000",
        price: 35,
        unit: "metre",
        options: [{ label: "Cable Type", values: ["Copper", "CCS"] }]
      },
      {
        id: "cat6-cable",
        name: "CAT6 Cable",
        description: "Network cable for IP camera installations.",
        image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1000",
        price: 25,
        unit: "metre",
        options: [{ label: "Cable Type", values: ["UTP", "FTP"] }]
      },
      {
        id: "power-cable",
        name: "Power Cable",
        description: "Cable for power connections.",
        image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1000",
        price: 20,
        unit: "metre",
        options: [{ label: "Cable Type", values: ["2 Core", "3 Core"] }]
      }
    ]
  },

  "power-supply": {
    title: "Power Supply",
    description: "Select power equipment for your CCTV system.",
    items: [
      {
        id: "individual-adapter",
        name: "Individual Adapter",
        description: "Power adapter for an individual camera.",
        image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1000",
        price: 250,
        unit: "piece",
        options: [{ label: "Output", values: ["12V 1A", "12V 2A"] }]
      },
      {
        id: "4-channel-smps",
        name: "4 Channel SMPS",
        description: "Multi-output power supply for CCTV cameras.",
        image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1000",
        price: 700,
        unit: "piece",
        options: [{ label: "Channel", values: ["4 Channel"] }]
      },
      {
        id: "8-channel-smps",
        name: "8 Channel SMPS",
        description: "Power supply for multiple CCTV cameras.",
        image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?w=1000",
        price: 1200,
        unit: "piece",
        options: [{ label: "Channel", values: ["8 Channel"] }]
      }
    ]
  },

  accessories: {
    title: "CCTV Accessories",
    description: "Choose the additional materials you need.",
    items: [
      {
        id: "bnc-connector",
        name: "BNC Connector",
        description: "Connector used with compatible CCTV video cables.",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000",
        price: 20,
        unit: "piece",
        options: [{ label: "Type", values: ["Standard", "Screw Type"] }]
      },
      {
        id: "dc-connector",
        name: "DC Connector",
        description: "Connector for CCTV camera power connections.",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000",
        price: 15,
        unit: "piece",
        options: [{ label: "Type", values: ["Male", "Female"] }]
      },
      {
        id: "junction-box",
        name: "Junction Box",
        description: "Protective box for camera cable connections.",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000",
        price: 100,
        unit: "piece",
        options: [{ label: "Size", values: ["Small", "Medium", "Large"] }]
      },
      {
        id: "rj45-connector",
        name: "RJ45 Connector",
        description: "Connector for Ethernet network cables.",
        image: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000",
        price: 10,
        unit: "piece",
        options: [{ label: "Type", values: ["CAT6"] }]
      }
    ]
  }
};