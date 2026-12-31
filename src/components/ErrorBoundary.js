import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>Something went wrong</Text>
          <Text style={styles.message}>
            Brief ran into an unexpected error. Your saved RSS sources and
            settings are safe on your device.
          </Text>
          <Pressable
            onPress={this.handleReset}
            style={styles.button}
            accessibilityRole="button"
            accessibilityLabel="Try again"
          >
            <Text style={styles.buttonText}>Try Again</Text>
          </Pressable>
        </View>
      );
    }
    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
    backgroundColor: '#F7F6F2',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A18',
    marginBottom: 8,
  },
  message: {
    fontSize: 14.5,
    lineHeight: 21,
    color: '#5A5851',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    minHeight: 46,
    paddingHorizontal: 22,
    borderRadius: 10,
    backgroundColor: '#B83B2A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
