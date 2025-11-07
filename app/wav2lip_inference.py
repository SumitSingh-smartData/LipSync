import subprocess
import os

WAV2LIP_REPO_PATH = "Wav2Lip"  # Path to cloned repo
CHECKPOINT_PATH = os.path.join(WAV2LIP_REPO_PATH, "wav2lip_gan.pth")

def run_wav2lip(video_path: str, audio_path: str, output_path: str):
    """
    Run Wav2Lip inference CLI to generate lip-synced video.
    """
    command = [
        "python",
        os.path.join(WAV2LIP_REPO_PATH, "inference.py"),
        "--checkpoint_path",
        CHECKPOINT_PATH,
        "--face",
        video_path,
        "--audio",
        audio_path,
        "--outfile",
        output_path,
    ]

    # Run command, raising exception on error
    result = subprocess.run(command, capture_output=True, text=True)
    if result.returncode != 0:
        raise RuntimeError(f"Wav2Lip inference failed: {result.stderr}")
