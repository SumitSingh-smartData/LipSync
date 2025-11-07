import pyttsx3

engine = pyttsx3.init()
voices = engine.getProperty('voices')

print("Available voices:")
for voice in voices:
    print(f"ID: {voice.id} | Name: {voice.name} | Languages: {voice.languages} | Gender: {getattr(voice, 'gender', 'N/A')}")
