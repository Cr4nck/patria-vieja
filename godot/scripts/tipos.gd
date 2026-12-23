class_name Tipos
extends Resource
## Huesos y animaciones según lo que lleva en las manos. Lo escribe herramientas/hornear/personajes.gd.
@export var nombres := {}   # tipo -> nombres de los huesos
@export var padres := {}    # tipo -> a qué hueso va unido cada uno
@export var nace := {}      # tipo -> dónde nace cada hueso, en medidas del modelo
@export var libs := {}      # tipo -> animaciones
