# 1. Start with a clean, lightweight Linux box with Python 3.10
FROM python:3.10-slim

# 2. Set our working folder inside the box
WORKDIR /app

# 3. CRUCIAL: Install the hidden system drivers that OpenCV needs so it doesn't crash
RUN apt-get update && apt-get install -y libgl1-mesa-glx libglib2.0-0

# 4. Copy our package list into the box and install them
COPY requirements.txt .
RUN pip install -r requirements.txt

# 5. Copy the rest of our Python code into the box
COPY . .

# 6. Expose the port and boot up Flask
EXPOSE 5000
CMD ["python", "app.py"]