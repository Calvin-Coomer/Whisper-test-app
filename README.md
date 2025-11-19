# Whisper Transcription App

A modern, privacy-focused web application for transcribing audio files using OpenAI's Whisper AI model running locally on your machine. Built with Nuxt 3, Vue 3, and Vuetify 3.

![Status](https://img.shields.io/badge/status-active-success.svg)
![License](https://img.shields.io/badge/license-MIT-blue.svg)

## Features

- 🎤 **Local Processing** - All transcription happens on your machine, audio never leaves your device
- 🚀 **Multiple Models** - Choose from tiny to large-v3 models
- 🌍 **99+ Languages** - Including Afrikaans, English, Spanish, French, German, and many more
- ⏱️ **Timestamps** - Word-level timestamps for precise transcription
- 📥 **Multiple Export Formats** - Download as TXT, SRT, VTT, or JSON
- 🎨 **Modern UI** - Beautiful Material Design interface with dark/light mode
- 🔒 **100% Private** - No cloud APIs, complete privacy
- ⚡ **GPU Acceleration** - Optional NVIDIA GPU support for 5-10x faster processing

## Screenshots

**Main Interface:**
- Model selection (tiny, base, small, medium, large variants)
- Drag & drop audio file upload
- Real-time transcription progress
- Results with timestamps and export options

## Table of Contents

- [System Requirements](#system-requirements)
- [Installation](#installation)
  - [CPU Setup (Default)](#cpu-setup-default)
  - [GPU Setup (Optional - NVIDIA Only)](#gpu-setup-optional---nvidia-only)
- [Running the Application](#running-the-application)
- [Usage Guide](#usage-guide)
- [Available Models](#available-models)
- [Supported Languages](#supported-languages)
- [Supported Audio Formats](#supported-audio-formats)
- [Export Formats](#export-formats)
- [Performance](#performance)
- [Troubleshooting](#troubleshooting)
- [Development](#development)
- [License](#license)

---

## System Requirements

### Minimum Requirements (CPU Mode)
- **CPU:** Modern multi-core processor (4+ cores recommended)
- **RAM:** 4GB (8GB+ recommended)
- **Storage:** 5GB free space
- **OS:** Ubuntu 20.04+, macOS 10.15+, or Windows 10+

### Recommended Requirements
- **CPU:** AMD Ryzen 5 / Intel i5 or better
- **RAM:** 16GB+ (for larger models)
- **Storage:** 10GB+ free space
- **Optional GPU:** NVIDIA GPU with CUDA support (RTX 2060 or better)

### Your System
- **CPU:** AMD Ryzen 5 9600X (6-core/12-thread) ✅
- **RAM:** 30GB ✅
- **GPU:** AMD Radeon (for CUDA acceleration, NVIDIA GPU needed)

---

## Installation

### Prerequisites

Install these first:

```bash
# Update system packages
sudo apt update

# Install FFmpeg (required for audio processing)
sudo apt install -y ffmpeg

# Install Python virtual environment support
sudo apt install -y python3-full python3-venv

# Verify installations
ffmpeg -version
python3 --version  # Should be 3.8+
```

---

## CPU Setup (Default)

This is the standard setup that works on any system.

### 1. Create Python Virtual Environment

```bash
# Navigate to project directory
cd /home/calvin/IdeaProjects/temp

# Create virtual environment
python3 -m venv whisper-env

# Activate virtual environment
source whisper-env/bin/activate
```

### 2. Install Python Dependencies

```bash
# Upgrade pip
pip install --upgrade pip

# Install PyTorch (CPU version)
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu

# Install OpenAI Whisper
pip install -U openai-whisper

# Verify installation
python -c "import torch; print(f'PyTorch: {torch.__version__}')"
python -c "import whisper; print('Whisper: Installed successfully')"
```

### 3. Download Whisper Models (Optional but Recommended)

Pre-download models to avoid waiting during first use:

```bash
# Still in virtual environment
python << 'EOF'
import whisper

# Download recommended models
print("Downloading tiny model...")
whisper.load_model("tiny")

print("Downloading base model...")
whisper.load_model("base")

print("Downloading small model (recommended)...")
whisper.load_model("small")

print("All models ready!")
EOF

# Deactivate virtual environment
deactivate
```

### 4. Install Node.js Dependencies

```bash
# Navigate to app directory
cd whisper-app

# Install dependencies
npm install

# Verify installation
npm list
```

### 5. You're Ready!

Skip to [Running the Application](#running-the-application)

---

## GPU Setup (Optional - NVIDIA Only)

**⚠️ Note:** This requires an NVIDIA GPU. AMD GPUs are not supported for CUDA acceleration.

### Benefits of GPU Acceleration
- **5-10x faster transcription**
- Same accuracy as CPU
- Handles larger models easily

### 1. Check if You Have NVIDIA GPU

```bash
lspci | grep -i nvidia
```

If you see NVIDIA GPU listed, continue. Otherwise, use CPU setup.

### 2. Install NVIDIA Drivers

```bash
# Install recommended NVIDIA driver
sudo apt install -y nvidia-driver-535

# OR install latest
sudo ubuntu-drivers autoinstall

# Reboot system
sudo reboot
```

### 3. Install CUDA Toolkit

```bash
# Install CUDA Toolkit
sudo apt install -y nvidia-cuda-toolkit

# Verify installation
nvidia-smi  # Should show your GPU

# Check CUDA version
nvcc --version
```

### 4. Create Python Virtual Environment

```bash
cd /home/calvin/IdeaProjects/temp
python3 -m venv whisper-env
source whisper-env/bin/activate
```

### 5. Install PyTorch with CUDA Support

```bash
# Upgrade pip
pip install --upgrade pip

# Install PyTorch with CUDA 12.1 support
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121

# OR for CUDA 11.8
# pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118

# Install OpenAI Whisper
pip install -U openai-whisper
```

### 6. Verify GPU is Detected

```bash
python << 'EOF'
import torch

print(f"PyTorch version: {torch.__version__}")
print(f"CUDA available: {torch.cuda.is_available()}")

if torch.cuda.is_available():
    print(f"CUDA version: {torch.version.cuda}")
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"GPU count: {torch.cuda.device_count()}")
else:
    print("⚠️ CUDA not available. Using CPU.")
EOF

deactivate
```

### 7. Install Node.js Dependencies

```bash
cd whisper-app
npm install
```

### 8. Monitor GPU During Transcription

In a separate terminal, watch GPU usage in real-time:

```bash
watch -n 1 nvidia-smi
```

During transcription, you'll see GPU utilization spike to 80-100%.

---

## Running the Application

### Start the Development Server

```bash
cd /home/calvin/IdeaProjects/temp/whisper-app

# Start server
npm run dev
```

The app will be available at: **http://localhost:3000**

### For Production

```bash
# Build for production
npm run build

# Preview production build
npm run preview

# Or generate static site
npm run generate
```

---

## Usage Guide

### 1. Select Your Settings

**Model:** Choose based on your needs
- **tiny/base** - Fast, good for testing
- **small** - ⭐ Recommended for most users
- **medium/large** - Best quality, slower

**Language:**
- Select **"Auto Detect"** to let Whisper detect the language
- Or choose specific language (e.g., Afrikaans, English, Spanish)

**Task:**
- **Transcribe** - Keep original language
- **Translate to English** - Translate foreign audio to English

### 2. Upload Audio File

- Click the upload area or drag & drop your audio file
- Supported formats: WAV, MP3, M4A, FLAC, OGG, MP4
- Maximum size: 100MB

### 3. Wait for Transcription

- Progress bar shows elapsed time
- Processing time depends on:
  - Audio length
  - Selected model
  - CPU vs GPU

### 4. View & Export Results

**View:**
- Full transcription text
- Segments with timestamps
- Confidence scores
- Detected language

**Export:**
- **TXT** - Plain text
- **SRT** - SubRip subtitles (with timestamps)
- **VTT** - WebVTT subtitles (with timestamps)
- **JSON** - Complete data with metadata
- **Copy** - Copy to clipboard

---

## Available Models

| Model | Parameters | Size | RAM Usage | Speed (CPU) | Speed (GPU) | Quality |
|-------|-----------|------|-----------|-------------|-------------|---------|
| tiny | 39M | 75MB | ~1GB | ⚡⚡⚡ Very Fast | ⚡⚡⚡⚡ | Good |
| tiny.en | 39M | 75MB | ~1GB | ⚡⚡⚡ Very Fast | ⚡⚡⚡⚡ | Good |
| base | 74M | 142MB | ~1GB | ⚡⚡ Fast | ⚡⚡⚡⚡ | Better |
| base.en | 74M | 142MB | ~1GB | ⚡⚡ Fast | ⚡⚡⚡⚡ | Better |
| **small** | 244M | 466MB | ~2GB | ⚡ Medium | ⚡⚡⚡ | **High** ⭐ |
| small.en | 244M | 466MB | ~2GB | ⚡ Medium | ⚡⚡⚡ | High |
| medium | 769M | 1.5GB | ~5GB | 🐢 Slow | ⚡⚡ | Very High |
| medium.en | 769M | 1.5GB | ~5GB | 🐢 Slow | ⚡⚡ | Very High |
| large | 1550M | 2.9GB | ~10GB | 🐌 Very Slow | ⚡ | Highest |
| large-v1 | 1550M | 2.9GB | ~10GB | 🐌 Very Slow | ⚡ | Highest |
| large-v2 | 1550M | 2.9GB | ~10GB | 🐌 Very Slow | ⚡ | Highest |
| large-v3 | 1550M | 2.9GB | ~10GB | 🐌 Very Slow | ⚡ | Highest |

**Note:** `.en` models are English-only and slightly faster than multilingual versions.

---

## Supported Languages

Whisper supports 99+ languages including:

- **African:** Afrikaans, Amharic, Hausa, Shona, Somali, Swahili, Yoruba
- **Asian:** Chinese (Mandarin/Cantonese), Japanese, Korean, Hindi, Bengali, Thai, Vietnamese
- **European:** English, Spanish, French, German, Italian, Portuguese, Dutch, Polish, Russian, Ukrainian
- **Middle Eastern:** Arabic, Hebrew, Persian, Turkish
- And many more...

Select **"Auto Detect"** to automatically detect the language.

---

## Supported Audio Formats

- **WAV** - Uncompressed audio (best quality)
- **MP3** - Compressed audio
- **M4A** - Apple audio format
- **FLAC** - Lossless compressed audio
- **OGG** - Open source compressed audio
- **MP4** - Video file (extracts audio track)
- **AVI, MOV, WebM** - Other video formats

**Maximum file size:** 100MB

---

## Export Formats

### TXT (Plain Text)
Simple text file with the full transcription.

### SRT (SubRip Subtitle)
Standard subtitle format with timestamps:
```
1
00:00:00,000 --> 00:00:05,000
Hello, this is a transcription.

2
00:00:05,000 --> 00:00:10,000
With timestamps for each segment.
```

### VTT (WebVTT)
Web video text tracks format:
```
WEBVTT

00:00:00.000 --> 00:00:05.000
Hello, this is a transcription.
```

### JSON (Complete Data)
Full transcription data with metadata:
```json
{
  "text": "Full transcription...",
  "segments": [...],
  "language": "en"
}
```

---

## Performance

### Your System (AMD Ryzen 5 9600X, 30GB RAM)

#### CPU Mode (Current Setup)

| Audio Length | tiny | base | **small** | medium | large |
|--------------|------|------|-----------|--------|-------|
| 1 minute | ~10-20s | ~20-30s | **~1 min** | ~3-5 min | ~8-10 min |
| 10 minutes | ~2-3 min | ~5 min | **~15 min** | ~40 min | ~90 min |
| 1 hour | ~10-15 min | ~30 min | **~90 min** | ~4 hours | ~9 hours |

#### GPU Mode (with NVIDIA RTX 3060 or better)

| Audio Length | tiny | base | small | medium | large |
|--------------|------|------|-------|--------|-------|
| 1 minute | ~5s | ~5s | ~10s | ~15s | ~30s |
| 10 minutes | ~30s | ~1 min | ~2 min | ~5 min | ~10 min |
| 1 hour | ~3 min | ~6 min | ~12 min | ~30 min | ~60 min |

**GPU is 5-10x faster than CPU!**

---

## Troubleshooting

### "Transcription failed: Whisper not found"

**Solution:**
```bash
source /home/calvin/IdeaProjects/temp/whisper-env/bin/activate
whisper --help
```

If command not found, reinstall:
```bash
pip install -U openai-whisper
```

### "Out of memory" Error

**Solution:**
- Use a smaller model (tiny or base)
- Process shorter audio segments
- Close other applications

### "CUDA not available" (GPU Setup)

**Solution:**
```bash
# Check NVIDIA driver
nvidia-smi

# Reinstall PyTorch with CUDA
source whisper-env/bin/activate
pip uninstall torch torchvision torchaudio
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
```

### Very Slow Processing

**Solutions:**
- Use smaller model (tiny or base)
- For English audio, use `.en` models
- Consider GPU acceleration
- Check if other processes are using CPU

### Model Download Fails

Models are downloaded from HuggingFace. Check your internet connection or manually download:

```bash
source whisper-env/bin/activate
python -c "import whisper; whisper.load_model('small')"
```

### "Language 'auto' not valid"

This is fixed in the latest version. Update your code or select a specific language.

---

## Development

### Project Structure

```
whisper-app/
├── app.vue                      # Root component
├── pages/
│   └── index.vue               # Main page
├── components/
│   ├── AudioUploader.vue       # File upload
│   ├── ModelSelector.vue       # Model selection
│   ├── ProgressBar.vue         # Progress indicator
│   └── TranscriptionViewer.vue # Results display
├── server/
│   ├── api/
│   │   ├── transcribe.post.ts  # Transcription endpoint
│   │   └── models.get.ts       # Models list endpoint
│   └── utils/
│       ├── whisper.ts          # Whisper integration
│       └── fileHandler.ts      # File management
├── plugins/
│   └── vuetify.ts             # Vuetify config
├── types/
│   └── transcription.d.ts      # TypeScript types
└── nuxt.config.ts              # Nuxt configuration
```

### Tech Stack

- **Frontend:** Nuxt 3, Vue 3, Vuetify 3, TypeScript
- **Backend:** Nuxt Server (Nitro), Node.js
- **AI:** OpenAI Whisper (Python)
- **File Handling:** Formidable
- **Styling:** Material Design (Vuetify)

### API Endpoints

#### POST /api/transcribe
Transcribe an audio file.

**Request:**
```javascript
FormData {
  audio: File,
  model: 'small',
  language: 'en',
  task: 'transcribe'
}
```

**Response:**
```json
{
  "success": true,
  "transcription": {
    "text": "...",
    "segments": [...],
    "language": "en"
  },
  "processingTime": 45.2
}
```

#### GET /api/models
Get available Whisper models.

**Response:**
```json
{
  "success": true,
  "models": [...]
}
```

---

## Configuration

### Change Virtual Environment Path

Edit `server/utils/whisper.ts`:

```typescript
const PYTHON_PATH = '/path/to/your/whisper-env/bin/python'
const WHISPER_CLI = '/path/to/your/whisper-env/bin/whisper'
```

### Adjust File Size Limit

Edit `server/api/transcribe.post.ts`:

```typescript
const form = formidable({
  maxFileSize: 200 * 1024 * 1024, // Change to 200MB
  // ...
})
```

### Change Default Model

Edit `pages/index.vue`:

```typescript
const selectedModel = ref('base') // Change from 'small'
```

---

## Privacy & Security

- ✅ **100% Local Processing** - Audio never leaves your device
- ✅ **No Tracking** - No analytics or telemetry
- ✅ **No Cloud APIs** - Everything runs on your machine
- ✅ **Automatic Cleanup** - Uploaded files deleted after processing
- ✅ **Open Source** - Transparent code you can audit

---

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

## License

This project uses OpenAI Whisper, which is licensed under the MIT License.

**MIT License**

Copyright (c) 2025

Permission is hereby granted, free of charge, to any person obtaining a copy of this software...

---

## Credits

- **OpenAI Whisper** - https://github.com/openai/whisper
- **Nuxt 3** - https://nuxt.com
- **Vuetify 3** - https://vuetifyjs.com
- **Vue 3** - https://vuejs.org

---

## Support

For issues or questions:
- Check the [Troubleshooting](#troubleshooting) section
- Review the [OpenAI Whisper documentation](https://github.com/openai/whisper)
- Check your system logs for errors

---

**Made with ❤️ using locally-run AI**

No cloud APIs • Complete privacy • Open source