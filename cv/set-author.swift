// Sets the Author of a PDF in place: swift set-author.swift <file.pdf> <name>. Headless Chrome writes
// the title from <title> but ignores <meta name="author">. PDFKit keeps the text, links and tags.
// Creator gets the name too: macOS Spotlight and Finder show Creator as the author, and Chrome puts its user agent there.
import PDFKit
let a = CommandLine.arguments
let d = PDFDocument(url: URL(fileURLWithPath: a[1]))!
var attrs = d.documentAttributes ?? [:]
attrs[PDFDocumentAttribute.authorAttribute] = a[2]
attrs[PDFDocumentAttribute.creatorAttribute] = a[2]
d.documentAttributes = attrs
exit(d.write(to: URL(fileURLWithPath: a[1])) ? 0 : 1)
