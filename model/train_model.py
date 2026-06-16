"""
Train spam_model.h5 + vectorizer.pkl from the UCI SMS Spam Collection.
Run from the model/ directory: python train_model.py
"""
import io
import os
import pickle
import urllib.request
import zipfile

import numpy as np
import tensorflow as tf
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.model_selection import train_test_split

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_URL = "https://archive.ics.uci.edu/static/public/228/sms+spam+collection.zip"


def load_sms_data():
    raw = urllib.request.urlopen(DATA_URL, timeout=60).read()
    zf = zipfile.ZipFile(io.BytesIO(raw))
    # Archive contains SMSSpamCollection (no extension in some versions)
    names = zf.namelist()
    inner = next(n for n in names if "SMSSpamCollection" in n and not n.endswith("/"))
    text = zf.read(inner).decode("utf-8", errors="replace")
    lines = text.strip().split("\n")
    labels, messages = [], []
    for line in lines:
        if "\t" not in line:
            continue
        lab, msg = line.split("\t", 1)
        labels.append(1 if lab.strip().lower() == "spam" else 0)
        messages.append(msg.strip())
    return messages, np.array(labels, dtype=np.float32)


def main():
    print("Downloading dataset...")
    messages, y = load_sms_data()
    print(f"Loaded {len(messages)} messages.")

    vectorizer = TfidfVectorizer(max_features=5000, ngram_range=(1, 2))
    X = vectorizer.fit_transform(messages)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )

    X_train = X_train.toarray().astype(np.float32)
    X_test = X_test.toarray().astype(np.float32)

    n_features = X_train.shape[1]
    model = tf.keras.Sequential(
        [
            tf.keras.layers.Input(shape=(n_features,)),
            tf.keras.layers.Dense(128, activation="relu"),
            tf.keras.layers.Dropout(0.4),
            tf.keras.layers.Dense(64, activation="relu"),
            tf.keras.layers.Dropout(0.3),
            tf.keras.layers.Dense(1, activation="sigmoid"),
        ]
    )
    model.compile(
        optimizer=tf.keras.optimizers.Adam(1e-3),
        loss="binary_crossentropy",
        metrics=["accuracy"],
    )
    model.fit(
        X_train,
        y_train,
        validation_data=(X_test, y_test),
        epochs=12,
        batch_size=32,
        verbose=1,
    )

    out_model = os.path.join(BASE_DIR, "spam_model.h5")
    out_vec = os.path.join(BASE_DIR, "vectorizer.pkl")
    model.save(out_model)
    with open(out_vec, "wb") as f:
        pickle.dump(vectorizer, f)

    loss, acc = model.evaluate(X_test, y_test, verbose=0)
    print(f"Test accuracy: {acc:.4f}")
    print(f"Saved: {out_model}")
    print(f"Saved: {out_vec}")


if __name__ == "__main__":
    main()
