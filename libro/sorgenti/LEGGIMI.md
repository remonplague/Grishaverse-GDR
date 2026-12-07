# Sorgenti del Libro della Piccola Scienza

- `md/`: i capitoli, in Markdown. Le parole del glossario si scrivono `[[chiave]]` o `[[chiave|testo]]`;
  i link interni `[testo](#ancora)`; i riquadri con `>`; quelli che iniziano con **Fuori gioco.** diventano
  riquadri tratteggiati.
- `data_classi.py`, `data_compagnie.py`, `data_glossario.py`: le classi, i tipi di compagnia e il glossario.
- `build_libro.py`: costruisce `../libro.html` e controlla link e voci del glossario.

    pip install markdown
    python3 build_libro.py ../libro.html
