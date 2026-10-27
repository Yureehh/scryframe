# Owned ONNX fixture

`double-float32.onnx` is a 130-byte authored ONNX graph: float32 input `x` of
shape `[1,4]`, `Add(x,x)`, output `y` of the same shape. Opset 18, IR 9; no
trained weights, artwork or external data. It exercises real ORT Web WASM tensor
execution in ordinary Node CI without downloading models.

Generated with ONNX's `helper.make_graph`, `helper.make_model` and
`helper.make_tensor_value_info`; producer `Scryframe deterministic test fixture`.
This is a test fixture, not a detector/recognizer benchmark or browser compatibility
claim. No repository-wide source license is selected by adding it.
